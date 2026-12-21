/**
 * The new columns come from chain data that the database does not hold, so existing
 * rows cannot be backfilled. Refuse a populated database instead of leaving gaps.
 */
module.exports = class ExtrinsicRawAndMortality1797858635947 {
    name = 'ExtrinsicRawAndMortality1797858635947'

    async up(db) {
        const [{ has_extrinsics }] = await db.query(`SELECT EXISTS (SELECT 1 FROM "extrinsic") AS has_extrinsics`)
        if (has_extrinsics) {
            throw new Error("ExtrinsicRawAndMortality1797858635947 requires a clean reindex: raw bytes and mortality cannot be backfilled for extrinsics that are already indexed. Drop the database and start the processor from genesis. Local: npx sqd down && npx sqd up && npx sqd migration:apply")
        }
        await db.query(`ALTER TABLE "extrinsic" ADD "raw" bytea`)
        await db.query(`ALTER TABLE "extrinsic" ADD "mortality" character varying(8)`)
        await db.query(`ALTER TABLE "extrinsic" ADD "mortality_period" integer`)
        await db.query(`ALTER TABLE "extrinsic" ADD "valid_from_block" integer`)
        await db.query(`ALTER TABLE "extrinsic" ADD "valid_to_block" integer`)
    }

    async down(db) {
        await db.query(`ALTER TABLE "extrinsic" DROP COLUMN "valid_to_block"`)
        await db.query(`ALTER TABLE "extrinsic" DROP COLUMN "valid_from_block"`)
        await db.query(`ALTER TABLE "extrinsic" DROP COLUMN "mortality_period"`)
        await db.query(`ALTER TABLE "extrinsic" DROP COLUMN "mortality"`)
        await db.query(`ALTER TABLE "extrinsic" DROP COLUMN "raw"`)
    }
}
