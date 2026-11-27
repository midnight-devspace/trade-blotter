/**
 * @typedef {import('typeorm').MigrationInterface} MigrationInterface
 * @typedef {import('typeorm').QueryRunner} QueryRunner
 */

/**
 * @class
 * @implements {MigrationInterface}
 */
export class CreateTradesTable1795729903063 {
    name = 'CreateTradesTable1795729903063'

    /**
     * @param {QueryRunner} queryRunner
     */
    async up(queryRunner) {
        await queryRunner.query(`
            CREATE TABLE "trades" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "symbol" character varying(20) NOT NULL,
                "quantity" integer NOT NULL,
                "trader" character varying(100) NOT NULL,
                "book" character varying(100) NOT NULL,
                "counterparty" character varying(100) NOT NULL,
                "price" numeric(18, 4) NOT NULL,
                "side" character varying(4) NOT NULL,
                "status" character varying(10) NOT NULL DEFAULT 'ACTIVE',
                "trade_date" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "chk_trade_price" CHECK ("price" > 0),
                CONSTRAINT "chk_trade_quantity" CHECK ("quantity" > 0),
                CONSTRAINT "chk_trade_status" CHECK ("status" IN ('ACTIVE', 'CANCELLED')),
                CONSTRAINT "chk_trade_side" CHECK ("side" IN ('BUY', 'SELL')),
                CONSTRAINT "PK_c6d7c36a837411ba5194dc58595" PRIMARY KEY ("id")
            )
        `);
    }

    /**
     * @param {QueryRunner} queryRunner
     */
    async down(queryRunner) {
        await queryRunner.query(`
            DROP TABLE "trades"
        `);
    }
}
