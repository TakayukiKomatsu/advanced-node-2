# advanced-node

Project built while following the Udemy course **"NodeJs Avançado com TDD, Clean Architecture e Typescript"** by Rodrigo Manguinho — building an API with a well-defined, decoupled architecture, using TDD as the working methodology.

> 🚧 **Work in progress**

Note: this repo intentionally diverges from the instructor's tooling — it uses **Vitest** instead of Jest, **Biome** instead of ESLint, **pnpm** instead of npm, and native **ESM** TypeScript.

## Current status

The **Facebook authentication** use case is implemented at the domain level, fully driven by tests:

given a Facebook access token, `FacebookAuthenticationService` loads the user's data from the Facebook API, loads or creates the matching user account, and issues an `AccessToken` (30-minute expiration). An invalid token yields an `AuthenticationError`.

All external dependencies (Facebook API, user account repository, token generator) exist only as **contracts** (interfaces) — there are no infrastructure implementations yet. The service is exercised entirely through typed test doubles.

## Where the course is heading

By the end, the project grows into a complete API with two use cases — **Facebook login** and **change profile picture** — across four Clean Architecture layers:

| Layer | Responsibility | Status |
| --- | --- | --- |
| `domain` | Use cases, entities, contracts (gateways/repos) | 🟡 in progress |
| `application` | Controllers, middlewares, validation, HTTP helpers | ⬜ not started |
| `infra` | Postgres (TypeORM) repos, Facebook API, JWT, AWS S3, axios | ⬜ not started |
| `main` | Express setup, routes, factories, adapters (composition root) | ⬜ not started |

Along the way the course exercises **SOLID** principles and design patterns such as Factory, Adapter, Composite, Decorator, Dependency Injection, and Chain of Responsibility.

## Project structure

```
src/domain/
├── features/        # Use-case interfaces (FacebookAuthentication)
├── models/          # Domain entities (AccessToken, FacebookAccount)
├── errors/          # Domain errors (AuthenticationError)
└── data/
    ├── services/    # Use-case implementations (FacebookAuthenticationService)
    └── contracts/   # Dependency interfaces
        ├── apis/    # LoadFacebookUserApi
        ├── repos/   # LoadUserAccountRepository, SaveFacebookAccountRepository
        └── crypto/  # TokenGenerator

tests/               # Mirrors the src layout
```

Conventions:

- **Contract pattern** — each contract is an `interface` with its `Params`/`Result` types co-located in a same-named `namespace`.
- **Barrel exports** — every folder has an `index.ts`; always import from the barrel using `@/` path aliases.

## Tech stack

- **TypeScript** (strict, native ESM, `@/` aliases rewritten by `tsc-alias` on build)
- **Vitest** for tests and coverage
- **Biome** for linting and formatting (no semicolons, single quotes, 2-space indent)
- **Husky + lint-staged** — pre-commit runs lint + related tests; pre-push runs the full check + coverage
- **pnpm** as the package manager

## Getting started

```sh
pnpm install
```

## Scripts

| Command | Description |
| --- | --- |
| `pnpm test` | Run all tests once |
| `pnpm test:watch` | Run tests in watch mode |
| `pnpm test:coverage` | Run tests with coverage |
| `pnpm lint` / `pnpm lint:fix` | Check / autofix lint and formatting |
| `pnpm typecheck` | Type-check without emitting |
| `pnpm build` | Compile to `dist/` and rewrite path aliases |
| `pnpm check` | Lint + typecheck + tests |

Run a single test file or test by name:

```sh
pnpm test tests/data/services/facebook-authentication.spec.ts
pnpm test -t 'Should call LoadFacebookUserAPI'
```

## Workflow

Strict TDD: write a failing test first, then the minimal code to pass it, then refactor. Git hooks enforce the checks — don't bypass them with `--no-verify`.

## License

MIT
