# Deployment and release checks

Use Node 22.14 or newer and the pinned pnpm version. CI uses Node 22.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm typecheck
pnpm lint
pnpm --filter @agentconsent/react test
pnpm check:artifacts
node scripts/check-next-consumer.mjs
pnpm --filter @agentconsent/site test
```

Browser tests serve `apps/site/out`, including Markdown mirrors, using the local
static preview server. Build before running them. Production hosting is Cloudflare
Pages with the repository root as its build root, `pnpm build` as its build command,
and `apps/site/out` as its output directory. These are the required values; the
actual dashboard configuration still requires account-side verification.

## Library publication

Version 0.2 changes the ConsentMemory and AuthorityBoundary Root schemas. Review
the migration section of the library guide and CHANGELOG before tagging `react-v0.2.0`.
The tag workflow validates source, the static site, package contents, installers,
Markdown mirrors and a packed App Router consumer before OIDC publishing. No tag
or npm publication is implied by a maintenance PR.

React 18 and 19 packed SSR compatibility runs in CI. A successful Next.js build
checks the packed client boundary; browser interaction and accessibility are tested
on the site's client compositions. This does not cover every consumer framework.

## Dependency and hosting checks

The scheduled security workflow installs the frozen lockfile and separately audits
production and development dependencies. Audit failure, including registry failure,
is a failed check. Review transitive override compatibility before removing overrides;
run the complete production build and browser suite after any lockfile change.
The `minimatch@3.1.5` brace-expansion override crosses a major version and remains a
specific follow-up until an upstream upgrade removes that dependency path.

Inventory deployed response headers before changing Content-Security-Policy.
The repository currently pins only the Open Graph image MIME type. Edge-injected
CSP, anti-framing, MIME-sniffing, referrer, and permissions headers remain unverified.
Inspect `/`, `/library/`, `/llms.txt`, `/about.md` and `/opengraph-image` after deployment.
A future CSP must accommodate generated Next inline scripts using hashes/nonces
rather than weakening script policy to make tests pass. Do not treat local preview
headers as evidence about the deployed edge.

Before release, verify npm latest/provenance, account publication restrictions,
private vulnerability reporting and current repository alerts. These require live
account access. Screen-reader, touch and zoom/reflow checks complement automated
axe coverage and remain release review responsibilities.
