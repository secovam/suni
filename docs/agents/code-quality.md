# Code quality and tooling

The repository uses Ultracite with Oxlint and Oxfmt. Treat `oxlint.config.ts` and `oxfmt.config.ts` as the source of truth for enforced rules and formatting.

- Run `pnpm run check` to check lint and formatting; run `pnpm run fix` to apply available fixes.
- Before committing code changes, run `pnpm run fix` and review the resulting diff. Before pushing, run `pnpm run check:changed` (lint and format, type-aware lint, types for affected packages, knip, duplication with `jscpd`).
- For named functions, follow the declaration style required by `oxlint.config.ts`. Use arrow functions for callbacks. The config has scoped exceptions for web routes and components.
- Name complex conditions, use early returns for error cases, and avoid nested ternaries.
- Remove `console.log`, `debugger`, and `alert` from production code.
- Project rules live in `tools/oxlint/suni/` (the `suni/*` rules in `oxlint.config.ts`). They cover bounded `z.string()`, no nullable text, router types from `AppRouterInputs`/`AppRouterOutputs`, and no `catch` that only returns an empty fallback (`suni/no-silent-catch-fallback`). Fix the code; do not disable the rule.
- Guardrail configs (`oxlint.config.ts`, `oxlint-type-aware.config.ts`, `knip.json`, `.jscpd.json`, `lefthook.yml`, `packages/config/tsconfig.base.json`) are not edited or loosened without explicit user approval. When a check fails, fix the code, not the check.
- `pnpm run check:type-aware` runs the type-aware rules (`no-unnecessary-condition`, `no-unnecessary-type-assertion`) with `oxlint-type-aware.config.ts`. It also runs in CI and on pre-push.
