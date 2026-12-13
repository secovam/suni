import { OpenAPIHandler } from "@orpc/openapi/fetch";
import { OpenAPIReferencePlugin } from "@orpc/openapi/plugins";
import { ORPCError, onError, ValidationError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { ZodToJsonSchemaConverter } from "@orpc/zod/zod4";
import { captureException, init as initSentry } from "@sentry/bun";
import { appRouter } from "@suni/api/routers/index";
import { initLogger } from "evlog";
import { createAuthMiddleware } from "evlog/better-auth";
import { createFsDrain } from "evlog/fs";
import { evlog } from "evlog/hono";
import type { EvlogVariables } from "evlog/hono";
import { Hono } from "hono";
import type { Context } from "hono";
import { cors } from "hono/cors";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";

import { createContext } from "./context";
import { ENV } from "./env.server";
import { auth } from "./services";

// Without a DSN (local development and tests) Sentry stays disabled.
initSentry({ dsn: ENV.SENTRY_DSN, environment: ENV.NODE_ENV });

initLogger({
  env: { service: "suni-server" },
});

const identifyUser = createAuthMiddleware(auth, {
  exclude: ["/api/auth/**"],
  maskEmail: true,
});

const app = new Hono<EvlogVariables>();

function handleError<T>(error: T) {
  // 4xx oRPC errors (validation, auth, not found) are expected answers, not bugs.
  if (!(error instanceof ORPCError) || error.status >= 500) {
    captureException(error);
  }

  console.error(error);
}

// Errors outside oRPC, e.g. reading the session when the database is down.
function handleUnexpectedError(error: Error, c: Context) {
  if (error instanceof HTTPException) {
    return error.getResponse();
  }

  captureException(error);
  console.error(error);

  return c.text("Internal Server Error", 500);
}

app.onError(handleUnexpectedError);

// Default Zod messages (e.g. a missing field) in Spanish; schemas keep their own messages.
z.config(z.locales.es());

// oRPC answers failed input validation with a generic English message; send the schema's own message instead.
async function schemaErrorMessage<T>({ next }: { next: () => Promise<T> }) {
  try {
    return await next();
  } catch (error) {
    if (
      error instanceof ORPCError &&
      error.code === "BAD_REQUEST" &&
      error.cause instanceof ValidationError
    ) {
      throw new ORPCError("BAD_REQUEST", {
        message: error.cause.issues[0]?.message ?? error.message,
        data: error.data,
        cause: error.cause,
      });
    }

    throw error;
  }
}

app.use(
  evlog(process.env.NODE_ENV === "production" ? {} : { drain: createFsDrain() })
);

app.use("*", async (c, next) => {
  await identifyUser(c.get("log"), c.req.raw.headers, c.req.path);

  return next();
});

app.use(
  "/*",
  cors({
    origin: ENV.CORS_ORIGIN,
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.on(["POST", "GET"], "/api/auth/*", (c) => auth.handler(c.req.raw));

export const apiHandler = new OpenAPIHandler(appRouter, {
  plugins: [
    new OpenAPIReferencePlugin({
      schemaConverters: [new ZodToJsonSchemaConverter()],
    }),
  ],
  // Client interceptors wrap only the procedure, so malformed request bodies (a 400) never reach handleError.
  clientInterceptors: [onError(handleError), schemaErrorMessage],
});

export const rpcHandler = new RPCHandler(appRouter, {
  // Client interceptors wrap only the procedure, so malformed request bodies (a 400) never reach handleError.
  clientInterceptors: [onError(handleError), schemaErrorMessage],
});

app.use("/*", async (c, next) => {
  const context = await createContext({ context: c });

  const rpcResult = await rpcHandler.handle(c.req.raw, {
    prefix: "/rpc",
    context,
  });

  if (rpcResult.matched) {
    return c.newResponse(rpcResult.response.body, rpcResult.response);
  }

  const apiResult = await apiHandler.handle(c.req.raw, {
    prefix: "/api-reference",
    context,
  });

  if (apiResult.matched) {
    return c.newResponse(apiResult.response.body, apiResult.response);
  }

  return next();
});

app.get("/", (c) => c.text("OK"));

// Portless passes HOST=127.0.0.1. Bun ignores it by default and listens on every interface, sharing the port with any other local app on 127.0.0.1.
export default { fetch: app.fetch, hostname: process.env["HOST"] };
