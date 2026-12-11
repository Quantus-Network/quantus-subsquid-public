# Substrate Indexer Setup Guide

This guide will help you set up and run a Subsquid-based indexer for a Substrate chain. The indexer tracks balance transfers and can be extended to track other events and calls.

## Running the indexer

Follow the [local setup guide](QUICK_INSTALL_AND_RUN.md) to configure an RPC endpoint,
start PostgreSQL and Hasura, and run the processor. It also covers resuming the
processor and reindexing databases created by the previous initial migration.

## Development

- The processor configuration is in `src/processor.ts`
- The GraphQL schema is in `schema.graphql`
- The database migrations are in `db/migrations`

## Current Features

- Tracks balance transfers
- Stores transfer amounts, fees, and account information
- Provides GraphQL API for querying the indexed data

### Reversible Transfers

This indexer also tracks the full lifecycle of reversible transfers:
- **Scheduled**: When a new reversible transfer is created.
- **Executed**: When a scheduled transfer is successfully completed.
- **Cancelled**: When a scheduled transfer is cancelled before execution.

The indexer creates or updates `ReversibleTransfer` entities in the database and creates a single `Event` entity when a transfer is first scheduled.

## Querying Data

The GraphQL server provides a flexible API for querying the indexed data. Here are a few examples:

## Extending

To add new events or calls to track:

1. Update the processor configuration in `src/processor.ts`
2. Update the GraphQL schema in `schema.graphql`
3. Generate new migrations:
```bash
sqd migration:generate
```

## Troubleshooting

Check that PostgreSQL and Hasura are healthy and that `RPC_ENDPOINT` in `.env`
points to the chain you intend to index. See the
[reindex instructions](QUICK_INSTALL_AND_RUN.md#reindex-an-older-database) if the
initial migration finds tables created by the previous migration.

## In case we need to redo this - how to create a new subsquid project

1. Install Subsquid CLI globally:
```bash
npm install -g @subsquid/cli
```

2. Initialize a new Subsquid project:
```bash
sqd init substrate-indexer --template substrate
cd substrate-indexer
```


## Additional Resources

For more detailed information about the project structure and advanced features, please refer to the [original README](substrate-indexer/README.md) in the substrate-indexer directory.

## License

[Add your license information here] 
