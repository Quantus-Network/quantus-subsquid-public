import path from "path";
import fs from "fs";

const dir = path.join(__dirname, "../db/migrations");

function loadMigration() {
    const file = fs.readdirSync(dir).find((name) => name.endsWith("-ExtrinsicRawAndMortality.js"));
    if (!file) throw new Error("ExtrinsicRawAndMortality migration not found");
    const Migration = require(path.join(dir, file));
    return new Migration();
}

function fakeDb(hasExtrinsics: boolean) {
    const queries: string[] = [];
    return {
        queries,
        query: async (sql: string) => {
            queries.push(sql);
            return sql.startsWith("SELECT") ? [{ has_extrinsics: hasExtrinsics }] : [];
        },
    };
}

describe("ExtrinsicRawAndMortality migration", () => {
    it("adds the columns to an empty database, with raw stored as binary", async () => {
        const db = fakeDb(false);
        await loadMigration().up(db);

        const sql = db.queries.join("\n");
        for (const column of ["raw", "mortality", "mortality_period", "valid_from_block", "valid_to_block"]) {
            expect(sql).toContain(`ADD "${column}"`);
        }
        expect(sql).toContain(`ADD "raw" bytea`);
    });

    it("refuses a database that already holds extrinsics, which cannot be backfilled", async () => {
        const db = fakeDb(true);

        await expect(loadMigration().up(db)).rejects.toThrow(/reindex/);
        expect(db.queries.some((sql) => sql.startsWith("ALTER"))).toBe(false);
    });
});
