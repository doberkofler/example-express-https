# example-express-https

Small Express HTTPS server with session-based login and a generated self-signed
certificate for local development.

## Requirements

- Node.js 26 or newer
- pnpm (latest stable release; no version is pinned in the repository)

## Install

```bash
pnpm install
```

## Configuration

The server reads a JSON configuration file passed as the first command-line
argument and defaults to `config.json`:

```json
{
	"port": 443,
	"generateCentificate": true,
	"users": [{ "username": "admin", "password": "secret" }]
}
```

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `port` | number or `null` | `443` | HTTPS listen port between 1 and 65535. |
| `generateCentificate` | boolean or `null` | `false` | Generate a self-signed localhost certificate instead of loading `certificate.key` and `certificate.cert` from the working directory. |
| `users` | non-empty array | required | Accepted usernames and passwords. |

Configuration is validated with Zod at startup. Unknown fields are rejected.

## Usage

Build the bundle and start the server:

```bash
pnpm build
node out/index.js config.json
```

The bundle is ESM for Node.js 26 and is written to `out/index.js`.

## Development

```bash
pnpm install
pnpm verify           # typecheck, Oxlint, Knip, Oxfmt, build, coverage tests
pnpm typecheck        # tsc --noEmit for application and tests
pnpm lint             # Oxlint with type-aware checking
pnpm format           # Oxfmt
pnpm format:check     # verify formatting
pnpm knip             # unused code and dependency analysis
pnpm test             # Vitest
pnpm test:coverage    # Vitest with coverage thresholds
pnpm build            # production bundle
pnpm build:p          # minified production bundle
```

`pnpm verify` is the single non-interactive complete verification command used
by CI and dependency maintenance tooling.
