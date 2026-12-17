import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "addresses" DROP COLUMN "title";
  ALTER TABLE "addresses" DROP COLUMN "first_name";
  ALTER TABLE "addresses" DROP COLUMN "last_name";
  ALTER TABLE "addresses" DROP COLUMN "company";
  ALTER TABLE "addresses" DROP COLUMN "address_line2";
  ALTER TABLE "addresses" DROP COLUMN "city";
  ALTER TABLE "addresses" DROP COLUMN "state";
  ALTER TABLE "addresses" DROP COLUMN "postal_code";
  ALTER TABLE "addresses" DROP COLUMN "country";
  ALTER TABLE "orders" DROP COLUMN "shipping_address_phone";
  ALTER TABLE "orders" DROP COLUMN "shipping_address_title";
  ALTER TABLE "orders" DROP COLUMN "shipping_address_first_name";
  ALTER TABLE "orders" DROP COLUMN "shipping_address_last_name";
  ALTER TABLE "orders" DROP COLUMN "shipping_address_company";
  ALTER TABLE "orders" DROP COLUMN "shipping_address_address_line2";
  ALTER TABLE "orders" DROP COLUMN "shipping_address_city";
  ALTER TABLE "orders" DROP COLUMN "shipping_address_state";
  ALTER TABLE "orders" DROP COLUMN "shipping_address_postal_code";
  ALTER TABLE "orders" DROP COLUMN "shipping_address_country";
  ALTER TABLE "transactions" DROP COLUMN "billing_address_title";
  ALTER TABLE "transactions" DROP COLUMN "billing_address_first_name";
  ALTER TABLE "transactions" DROP COLUMN "billing_address_last_name";
  ALTER TABLE "transactions" DROP COLUMN "billing_address_company";
  ALTER TABLE "transactions" DROP COLUMN "billing_address_address_line2";
  ALTER TABLE "transactions" DROP COLUMN "billing_address_city";
  ALTER TABLE "transactions" DROP COLUMN "billing_address_state";
  ALTER TABLE "transactions" DROP COLUMN "billing_address_postal_code";
  ALTER TABLE "transactions" DROP COLUMN "billing_address_country";
  ALTER TABLE "transactions" DROP COLUMN "payment_method";
  ALTER TABLE "transactions" DROP COLUMN "stripe_customer_i_d";
  ALTER TABLE "transactions" DROP COLUMN "stripe_payment_intent_i_d";
  DROP TYPE "public"."enum_addresses_country";
  DROP TYPE "public"."enum_transactions_payment_method";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_addresses_country" AS ENUM('MA');
  CREATE TYPE "public"."enum_transactions_payment_method" AS ENUM('stripe');
  ALTER TABLE "addresses" ADD COLUMN "title" varchar;
  ALTER TABLE "addresses" ADD COLUMN "first_name" varchar;
  ALTER TABLE "addresses" ADD COLUMN "last_name" varchar;
  ALTER TABLE "addresses" ADD COLUMN "company" varchar;
  ALTER TABLE "addresses" ADD COLUMN "address_line2" varchar;
  ALTER TABLE "addresses" ADD COLUMN "city" varchar;
  ALTER TABLE "addresses" ADD COLUMN "state" varchar;
  ALTER TABLE "addresses" ADD COLUMN "postal_code" varchar;
  ALTER TABLE "addresses" ADD COLUMN "country" "enum_addresses_country" DEFAULT 'MA' NOT NULL;
  ALTER TABLE "orders" ADD COLUMN "shipping_address_phone" varchar NOT NULL;
  ALTER TABLE "orders" ADD COLUMN "shipping_address_title" varchar;
  ALTER TABLE "orders" ADD COLUMN "shipping_address_first_name" varchar;
  ALTER TABLE "orders" ADD COLUMN "shipping_address_last_name" varchar;
  ALTER TABLE "orders" ADD COLUMN "shipping_address_company" varchar;
  ALTER TABLE "orders" ADD COLUMN "shipping_address_address_line2" varchar;
  ALTER TABLE "orders" ADD COLUMN "shipping_address_city" varchar;
  ALTER TABLE "orders" ADD COLUMN "shipping_address_state" varchar;
  ALTER TABLE "orders" ADD COLUMN "shipping_address_postal_code" varchar;
  ALTER TABLE "orders" ADD COLUMN "shipping_address_country" varchar;
  ALTER TABLE "transactions" ADD COLUMN "billing_address_title" varchar;
  ALTER TABLE "transactions" ADD COLUMN "billing_address_first_name" varchar;
  ALTER TABLE "transactions" ADD COLUMN "billing_address_last_name" varchar;
  ALTER TABLE "transactions" ADD COLUMN "billing_address_company" varchar;
  ALTER TABLE "transactions" ADD COLUMN "billing_address_address_line2" varchar;
  ALTER TABLE "transactions" ADD COLUMN "billing_address_city" varchar;
  ALTER TABLE "transactions" ADD COLUMN "billing_address_state" varchar;
  ALTER TABLE "transactions" ADD COLUMN "billing_address_postal_code" varchar;
  ALTER TABLE "transactions" ADD COLUMN "billing_address_country" varchar;
  ALTER TABLE "transactions" ADD COLUMN "payment_method" "enum_transactions_payment_method";
  ALTER TABLE "transactions" ADD COLUMN "stripe_customer_i_d" varchar;
  ALTER TABLE "transactions" ADD COLUMN "stripe_payment_intent_i_d" varchar;`)
}
