# Landing

## Overview

This workspace is Suni's public website, a static Astro site styled with Tailwind v4. It speaks to two audiences: industry (beverage and food plants) and homes and businesses. It ships no framework runtime; the only client scripts are the small ones in `src/components/header.astro` and `src/components/carousel.astro`. It does not call the API.

## Key files

| File | Owns |
| --- | --- |
| `src/data/products.ts` | Product registry: every product page, the nav, the footer, and the product grids |
| `src/data/company.ts` | Legal name, phones, address, and social links |
| `src/pages/productos/[slug].astro` | One route for every product, split by `kind` |
| `src/layouts/base.astro` | `<head>` metadata, Open Graph, header, and footer |
| `src/styles/global.css` | Brand colors and shared utilities (`wrapper`, `eyebrow`, `btn-*`) |
| `src/assets/<page-slug>/` | Product photos, imported so `<Image>` optimizes them |

## Commands

See [package.json](package.json) for available scripts. From the repo root, run one with `pnpm --filter landing <script>`, or `pnpm run dev:landing` for the dev server at `https://landing.suni.localhost`.

## Conventions

- Add or edit a product only in `src/data/products.ts`. Pages, nav, and grids map over `PRODUCTS`; never branch on a slug.
- A product is `kind: "industrial"` (brand variants, features, applications) or `kind: "line"` (a list of items). `audience` decides which home section lists it.
- Import images from `src/assets/` and render them with `<Image>` from `astro:assets`. An image next to a visible label gets `alt=""`.
- Component and layout files are kebab-case, as the lint config requires.
- `check-types` runs `astro check`, which needs TypeScript 6 (the `astro-check` catalog in `pnpm-workspace.yaml`); TypeScript 7 has no JS API for it yet.
- There is no contact form. Adding one needs a public server procedure, so ask how to scope it first.
