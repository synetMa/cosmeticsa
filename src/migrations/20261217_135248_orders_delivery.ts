import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_orders_status" ADD VALUE 'confirmed' BEFORE 'completed';
  ALTER TYPE "public"."enum_orders_status" ADD VALUE 'shipped' BEFORE 'completed';
  CREATE TABLE "delivery" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"fee" numeric,
  	"free_from" numeric,
  	"notification_email" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "addresses" ALTER COLUMN "address_line1" SET NOT NULL;
  ALTER TABLE "orders" ALTER COLUMN "shipping_address_address_line1" SET NOT NULL;
  ALTER TABLE "orders" ALTER COLUMN "shipping_address_phone" SET NOT NULL;
  ALTER TABLE "orders" ALTER COLUMN "status" SET NOT NULL;
  ALTER TABLE "transactions" ALTER COLUMN "billing_address_address_line1" SET NOT NULL;
  ALTER TABLE "transactions" ALTER COLUMN "billing_address_phone" SET NOT NULL;
  ALTER TABLE "addresses" ADD COLUMN "name" varchar NOT NULL;
  ALTER TABLE "orders_items" ADD COLUMN "title" varchar;
  ALTER TABLE "orders_items" ADD COLUMN "size" varchar;
  ALTER TABLE "orders_items" ADD COLUMN "sku" varchar;
  ALTER TABLE "orders_items" ADD COLUMN "unit_price" numeric;
  ALTER TABLE "orders" ADD COLUMN "customer_name" varchar NOT NULL;
  ALTER TABLE "orders" ADD COLUMN "subtotal" numeric;
  ALTER TABLE "orders" ADD COLUMN "delivery_fee" numeric;
  ALTER TABLE "orders" ADD COLUMN "cart_i_d" numeric;
  ALTER TABLE "transactions" ADD COLUMN "billing_address_name" varchar NOT NULL;
  CREATE UNIQUE INDEX "orders_cart_i_d_idx" ON "orders" USING btree ("cart_i_d");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "delivery" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "delivery" CASCADE;
  ALTER TABLE "orders" ALTER COLUMN "status" SET DATA TYPE text;
  ALTER TABLE "orders" ALTER COLUMN "status" SET DEFAULT 'processing'::text;
  DROP TYPE "public"."enum_orders_status";
  CREATE TYPE "public"."enum_orders_status" AS ENUM('processing', 'completed', 'cancelled', 'refunded');
  ALTER TABLE "orders" ALTER COLUMN "status" SET DEFAULT 'processing'::"public"."enum_orders_status";
  ALTER TABLE "orders" ALTER COLUMN "status" SET DATA TYPE "public"."enum_orders_status" USING "status"::"public"."enum_orders_status";
  DROP INDEX "orders_cart_i_d_idx";
  ALTER TABLE "addresses" ALTER COLUMN "address_line1" DROP NOT NULL;
  ALTER TABLE "orders" ALTER COLUMN "shipping_address_phone" DROP NOT NULL;
  ALTER TABLE "orders" ALTER COLUMN "shipping_address_address_line1" DROP NOT NULL;
  ALTER TABLE "orders" ALTER COLUMN "status" DROP NOT NULL;
  ALTER TABLE "transactions" ALTER COLUMN "billing_address_phone" DROP NOT NULL;
  ALTER TABLE "transactions" ALTER COLUMN "billing_address_address_line1" DROP NOT NULL;
  ALTER TABLE "addresses" DROP COLUMN "name";
  ALTER TABLE "orders_items" DROP COLUMN "title";
  ALTER TABLE "orders_items" DROP COLUMN "size";
  ALTER TABLE "orders_items" DROP COLUMN "sku";
  ALTER TABLE "orders_items" DROP COLUMN "unit_price";
  ALTER TABLE "orders" DROP COLUMN "customer_name";
  ALTER TABLE "orders" DROP COLUMN "subtotal";
  ALTER TABLE "orders" DROP COLUMN "delivery_fee";
  ALTER TABLE "orders" DROP COLUMN "cart_i_d";
  ALTER TABLE "transactions" DROP COLUMN "billing_address_name";`)
}
