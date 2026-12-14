import { defineConfig } from "@coderabbitai/config";

const SOURCE_FILES = "{apps,packages}/**/*.{ts,tsx}";

const WEB_FILES = "apps/web/src/**/*.{ts,tsx}";

const WEB_COMPONENTS = "apps/web/src/**/*.tsx";

const API_FILES = "packages/api/src/**/*.ts";

const API_ROUTERS = "packages/api/src/routers/**/*.ts";

const DB_FILES = "packages/db/src/**/*.ts";

const DB_SCHEMA_AND_VALIDATION = "packages/db/src/{schema,validation}/**/*.ts";

const SERVER_FILES = "apps/server/src/**/*.ts";

const AUTH_FILES = "packages/auth/src/**/*.ts";

const LANDING_FILES = "apps/landing/src/**/*.{astro,ts}";

const DOC_FILES = "{**/AGENTS.md,docs/agents/**/*.md}";

// One entry per guide: CodeRabbit both learns the file and holds matching paths to it.
const DOC_RULES = [
  {
    files: "AGENTS.md",
    applyTo: SOURCE_FILES,
    instructions:
      "Hold changed code to the module structure, access scoping, and Hit every surface rules in AGENTS.md (using customers and ingredients as reference modules).",
  },
  {
    files: "AGENTS.md",
    applyTo: DOC_FILES,
    instructions:
      "Hold doc edits to the Documentation rules in AGENTS.md: keep only conventions, access rules, and traps hard to find in the source. Flag field or file catalogs, exact constants, narrated control flow, PR summaries, and text appended beside an outdated rule instead of replacing it.",
  },
  {
    files: "docs/agents/code-quality.md",
    applyTo: SOURCE_FILES,
    instructions:
      "Hold changed code to the rules in docs/agents/code-quality.md.",
  },
  {
    files: "docs/agents/typescript.md",
    applyTo: SOURCE_FILES,
    instructions:
      "Hold changed code to the rules in docs/agents/typescript.md.",
  },
  {
    files: "docs/agents/security-performance.md",
    applyTo: SOURCE_FILES,
    instructions:
      "Hold changed code to the rules in docs/agents/security-performance.md.",
  },
  {
    files: "docs/agents/react-accessibility.md",
    applyTo: WEB_COMPONENTS,
    instructions:
      "Hold changed code to the rules in docs/agents/react-accessibility.md.",
  },
  {
    files: "apps/web/AGENTS.md",
    applyTo: WEB_FILES,
    instructions: "Hold web changes to the conventions in apps/web/AGENTS.md.",
  },
  {
    files: "packages/api/AGENTS.md",
    applyTo: API_FILES,
    instructions:
      "Hold API changes to the conventions in packages/api/AGENTS.md.",
  },
  {
    files: "packages/db/AGENTS.md",
    applyTo: DB_FILES,
    instructions:
      "Hold database schema and validation changes to the conventions in packages/db/AGENTS.md.",
  },
  {
    files: "apps/server/AGENTS.md",
    applyTo: SERVER_FILES,
    instructions:
      "Hold server changes to the conventions in apps/server/AGENTS.md.",
  },
  {
    files: "packages/auth/AGENTS.md",
    applyTo: AUTH_FILES,
    instructions:
      "Hold auth changes to the conventions in packages/auth/AGENTS.md.",
  },
  {
    files: "apps/landing/AGENTS.md",
    applyTo: LANDING_FILES,
    instructions:
      "Hold landing changes to the conventions in apps/landing/AGENTS.md.",
  },
  {
    files: "docs/agents/testing.md",
    applyTo: SOURCE_FILES,
    instructions:
      "Hold changed tests to docs/agents/testing.md. Request tests only as those rules allow; do not ask for unit tests.",
  },
] as const;

export default defineConfig({
  language: "es",
  reviews: {
    profile: "assertive",
    request_changes_workflow: true,
    high_level_summary: false,
    review_status: false,
    auto_review: {
      enabled: true,
      drafts: true,
    },
    slop_detection: {
      enabled: true,
      include_all_authors: true,
    },
    pre_merge_checks: {
      override_requested_reviewers_only: true,
      docstrings: { mode: "off" },
      description: { mode: "error" },
      custom_checks: [
        {
          name: "Pattern consistency",
          mode: "error",
          instructions:
            "Fail if new modules, tables, routers, hooks, or web pages diverge from AGENTS.md and the reference modules (customers, ingredients): one file per API procedure with prefix/tag set once in index.ts, shared Zod schemas in @suni/db/validation/*, query/mutation hooks in apps/web/src/hooks/ without manual query invalidation, reuse of shared UI primitives (EntityStatus, PageHeader, StatusTabs, @suni/ui), alphabetical entries in nav-items.ts, and server-side filtering instead of filtering full lists in the client.",
        },
        {
          name: "Atomic writes and data integrity",
          mode: "error",
          instructions:
            "Fail if API writes use read-then-write instead of atomic UPDATE ... WHERE ... RETURNING, allow ordinary child edits without an active entity and active parents in the same statement, allow restore/unarchive without active parents (the entity itself may be archived), omit row locks (FOR UPDATE / FOR SHARE) in a transaction when a write depends on concurrent child rows, let unique violations throw 500 or silently unarchive/overwrite instead of returning CONFLICT, or use floating-point math for prices or quantities.",
        },
        {
          name: "UI states, permissions, and Spanish copy",
          mode: "error",
          instructions:
            "Fail if any data-fetching view or section lacks loading, empty, and error states, hides unrelated management actions when a secondary query fails, exposes UI without the `authClient.admin.checkRolePermission` check that matches its procedure's permission, omits reverse actions (such as archive without unarchive), or introduces English UI copy or accessibility labels.",
        },
        {
          name: "Guardrail integrity and AI diff hygiene",
          mode: "error",
          instructions:
            "Fail if the PR edits or loosens a guardrail config (oxlint.config.ts, oxlint-type-aware.config.ts, knip.json, .jscpd.json, lefthook.yml, packages/config/tsconfig.base.json) without explicit user approval and justification in the PR description, adds a package.json dependency without a stated need, swallows errors silently (empty or fallback-only catch) or adds unvalidated double casts (`as unknown as`), or leaves superseded or legacy files behind when it replaces an implementation.",
        },
      ],
    },
    path_filters: [
      // Vendored agent skills and generated files.
      "!.agents/**",
      "!skills-lock.json",
      "!apps/web/src/routeTree.gen.ts",
      "!packages/db/src/migrations/**",
      "!packages/ui/**",
    ],
    path_instructions: [
      ...DOC_RULES.map(({ applyTo, instructions }) => ({
        path: applyTo,
        instructions,
      })),
      {
        path: DB_SCHEMA_AND_VALIDATION,
        instructions:
          "Keep validation files free of Drizzle imports. Put unit conversions, prices, and quantities in shared Zod schemas using exact integer or fixed-scale bigint arithmetic, never floating-point math. Enforce business uniqueness (including case-insensitive names and composite keys) with PostgreSQL unique indexes or constraints, not only in application code.",
      },
      {
        path: API_ROUTERS,
        instructions:
          "Ordinary child edits require an active entity and active parents in the same `UPDATE ... WHERE`. Restore/unarchive may target an archived entity but must still check that its parents are active. State changes are one atomic `UPDATE ... WHERE ... RETURNING`, not a read followed by a write. Serialize writes that depend on concurrent child rows with row locks (`FOR UPDATE` / `FOR SHARE`) inside a transaction. Map unique-constraint violations to `CONFLICT` instead of unhandled errors or silently unarchiving/overwriting existing rows. Filter rows and strip admin-only fields in SQL, never in the UI. Do not ask for `log.audit()` or `withAudit()`; this repo tracks mutations with `modifiedBy` and timestamps.",
      },
      {
        path: WEB_COMPONENTS,
        instructions:
          "UI copy and accessibility text (`aria-label`, `sr-only`, `title`) must be in Spanish. Match existing module UI patterns (`customers`, `ingredients`): reuse shared components (`EntityStatus`, `PageHeader`, `StatusTabs`, `@suni/ui/components/*`), prefer tables plus modal form dialogs over redundant `/new` and `/edit` routes when fitting existing modules, expose `breadcrumbLabel` on detail routes, and keep `nav-items.ts` alphabetically ordered. Every data-fetching view renders loading, empty, and error states; a secondary query failure must show its error without removing unrelated actions. Gate permissioned UI with `authClient.admin.checkRolePermission` (using `role` from the `/_auth` route context) for the same permission its procedure checks. Send user-entered form values and keep unit/price conversions in shared Zod schemas or the API. A flex container holding a wide table needs `min-w-0`, a dialog whose trigger can disappear on close sets `finalFocus`, and form controls/selects must announce hints and errors to screen readers.",
      },
    ],
  },
  knowledge_base: {
    code_guidelines: {
      filePatterns: DOC_RULES.map(({ files, applyTo }) => ({ files, applyTo })),
    },
  },
});
