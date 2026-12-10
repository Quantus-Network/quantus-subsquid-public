module.exports = class ReversibleTransferStatus1796887907387 {
    name = 'ReversibleTransferStatus1796887907387'

    async up(db) {
        await db.query(`SET LOCAL statement_timeout = 0`)
        await db.query(`ALTER TABLE "scheduled_reversible_transfer" ADD "status" character varying(9)`)
        await db.query(`UPDATE "scheduled_reversible_transfer" SET "status" = 'PENDING'`)
        await db.query(`UPDATE "scheduled_reversible_transfer" s SET "status" = CASE e."result" WHEN 'Ok' THEN 'EXECUTED' WHEN 'Err' THEN 'FAILED' END FROM "executed_reversible_transfer" e WHERE e."scheduled_transfer_id" = s."id"`)
        await db.query(`UPDATE "scheduled_reversible_transfer" s SET "status" = 'CANCELLED' FROM "cancelled_reversible_transfer" c WHERE c."scheduled_transfer_id" = s."id"`)
        await db.query(`ALTER TABLE "scheduled_reversible_transfer" ALTER COLUMN "status" SET NOT NULL`)
        await db.query(`CREATE INDEX "IDX_2f0f0c09896c169cd078d1a2dc" ON "scheduled_reversible_transfer" ("status") `)
    }

    async down(db) {
        await db.query(`DROP INDEX "public"."IDX_2f0f0c09896c169cd078d1a2dc"`)
        await db.query(`ALTER TABLE "scheduled_reversible_transfer" DROP COLUMN "status"`)
    }
}
