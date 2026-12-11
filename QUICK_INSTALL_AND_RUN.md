# Run the Quantus Subsquid Indexer Locally

Use Node.js 24 (the version used by the project's Docker image), npm, and Docker
with the Compose plugin. Run the commands from the repository root in a POSIX
shell.

## Install and configure

```sh
npm ci
cp .env.example .env
```

Set `RPC_ENDPOINT` in `.env` to a Quantus node with the history you intend to
index. The template defaults to `ws://localhost:9944` for a node already
running on your machine. Keep the database and Hasura settings from the
template for local development. The template uses development credentials.

## Start PostgreSQL, Hasura, and the processor

```sh
docker compose -f docker-compose-dev.yml up --wait db graphql
npm run dev
```

Compose starts PostgreSQL and Hasura. The `dev` script builds the processor,
applies the migrations tracked in `db/migrations`, loads Hasura metadata, and
starts indexing. The default `START_BLOCK=0` builds a full index from genesis.

Open the Hasura console at <http://localhost:4350/console> and use the
`HASURA_GRAPHQL_ADMIN_SECRET` from `.env` there. The GraphQL endpoint is
<http://localhost:4350/v1/graphql>. If you change `GQL_PORT`, update
`HASURA_GRAPHQL_ENDPOINT` to match.

## Stop and resume

Press Ctrl+C in the processor terminal. To stop the containers while keeping
their local data, run:

```sh
docker compose -f docker-compose-dev.yml stop db graphql
```

Use the same two startup commands to resume. The processor continues from
its stored cursor. For a new, disposable test database, you can set
`START_BLOCK` to an absolute block height in `.env` before starting the
processor. A partial index excludes earlier history.

## Reindex an older database

`InitialSchema1790849787837` replaces `InitialSchema1790651935090`. The current
initial migration stops if those older indexer tables already exist. To
rebuild an old local index, stop the processor and run:

```sh
docker compose -f docker-compose-dev.yml down
docker compose -f docker-compose-dev.yml up --wait db graphql
npm run dev
```

`down` removes the local database container. This Compose file has no persistent
database volume configured for reuse, so this resets the local index. Back up
any data you need before resetting it. A database already using
`InitialSchema1790849787837` can apply the later migrations on startup.

## Refresh runtime metadata

For runtime upgrades on the same chain, update `metadata.jsonl` from the RPC
endpoint in `.env` and regenerate the TypeScript bindings:

```sh
bash scripts/regenerate_metadata.sh
npm run gen:types
```

## How the indexer fits together

- `src/processor.ts` configures the block range and selects chain data.
- `src/main.ts` connects to RPC and maps events and calls into indexed entities.
- `schema.graphql` defines the entities, and `db/migrations` defines their PostgreSQL tables.
- Hasura reads those tables and serves GraphQL using `hasura_metadata.json`.
