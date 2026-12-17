# cosmeticsa

Online cosmetics store for Morocco, built with Next.js and Payload CMS. Work in progress.

## Run it locally

You need Docker, and pnpm 12. pnpm downloads the right Node version by itself.

```sh
cp .env.example .env        # then fill in the values
docker compose up -d        # PostgreSQL on port 5433
pnpm install
pnpm payload migrate        # creates the tables
pnpm seed                   # optional sample products
pnpm dev                    # http://localhost:3000, admin at /admin
```

The first account created in `/admin` becomes the administrator.

## Checks

```sh
pnpm exec tsc --noEmit
pnpm test:int
pnpm build
```

See `CLAUDE.md` for the data model, access rules, design rules and build phases.
