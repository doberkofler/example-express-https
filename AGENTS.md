# Agent Rules for example-express-https

Small Express HTTPS server with session-based login and a local self-signed
certificate generator.

## Commands

```bash
pnpm install
pnpm verify           # typecheck, Oxlint, Knip, Oxfmt, build, coverage tests
pnpm typecheck
pnpm lint
pnpm format
pnpm knip
pnpm test
pnpm test:coverage
pnpm build
```

`pnpm verify` is the authoritative complete verification command. Never commit
`out`, `dist`, `coverage`, or `node_modules`.

## Invariants

- Configuration is validated with Zod in `lib/config.ts`; preserve the existing
  `generateCentificate` field spelling for configuration compatibility.
- Configuration files are loaded through the encryption-capable JSON loader in
  `lib/io.ts`.
- TLS uses either the generated self-signed certificate or `certificate.key` and
  `certificate.cert` from the working directory.
- Sessions are typed through the Zod adapter in `lib/session.ts`; do not add
  module augmentation with a relaxed lint exception.
- Node.js 26, ESM, TypeScript 7, Oxlint, Oxfmt, Knip, and Vitest are the supported
  toolchain. Do not pin pnpm versions.
