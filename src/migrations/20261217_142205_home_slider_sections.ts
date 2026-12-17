import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_home_blocks_home_benefits_items_icon" AS ENUM('check', 'flask', 'doctor', 'leaf', 'recycle', 'heart', 'drop', 'sun', 'truck', 'shield', 'cash', 'phone', 'gift');
  CREATE TYPE "public"."enum_home_blocks_home_products_source" AS ENUM('featured', 'newest', 'sale');
  CREATE TYPE "public"."enum_home_blocks_home_products_layout" AS ENUM('row', 'grid');
  ALTER TYPE "public"."enum_trust_icons_icon" ADD VALUE 'cash';
  ALTER TYPE "public"."enum_trust_icons_icon" ADD VALUE 'phone';
  ALTER TYPE "public"."enum_trust_icons_icon" ADD VALUE 'gift';
  CREATE TABLE "home_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"image_mobile_id" integer,
  	"button_url" varchar
  );
  
  CREATE TABLE "home_slides_locales" (
  	"title" varchar NOT NULL,
  	"eyebrow" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_blocks_home_benefits_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_home_blocks_home_benefits_items_icon" DEFAULT 'check' NOT NULL
  );
  
  CREATE TABLE "home_blocks_home_benefits_items_locales" (
  	"title" varchar NOT NULL,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_blocks_home_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_home_categories" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_home_categories_locales" (
  	"title" varchar NOT NULL,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_blocks_home_products" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"source" "enum_home_blocks_home_products_source" DEFAULT 'featured' NOT NULL,
  	"layout" "enum_home_blocks_home_products_layout" DEFAULT 'row' NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_home_products_locales" (
  	"title" varchar NOT NULL,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_blocks_home_concerns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_home_concerns_locales" (
  	"title" varchar NOT NULL,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_blocks_home_banner" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"button_url" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_home_banner_locales" (
  	"title" varchar NOT NULL,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_blocks_home_reviews" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_home_reviews_locales" (
  	"title" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_blocks_home_brands" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_home_brands_locales" (
  	"title" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_blocks_home_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_home_faq_locales" (
  	"title" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  ALTER TABLE "home" ADD COLUMN "slide_seconds" numeric DEFAULT 6;
  ALTER TABLE "home_slides" ADD CONSTRAINT "home_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_slides" ADD CONSTRAINT "home_slides_image_mobile_id_media_id_fk" FOREIGN KEY ("image_mobile_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_slides" ADD CONSTRAINT "home_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_slides_locales" ADD CONSTRAINT "home_slides_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_slides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_home_benefits_items" ADD CONSTRAINT "home_blocks_home_benefits_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_home_benefits"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_home_benefits_items_locales" ADD CONSTRAINT "home_blocks_home_benefits_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_home_benefits_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_home_benefits" ADD CONSTRAINT "home_blocks_home_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_home_categories" ADD CONSTRAINT "home_blocks_home_categories_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_home_categories_locales" ADD CONSTRAINT "home_blocks_home_categories_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_home_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_home_products" ADD CONSTRAINT "home_blocks_home_products_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_home_products_locales" ADD CONSTRAINT "home_blocks_home_products_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_home_products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_home_concerns" ADD CONSTRAINT "home_blocks_home_concerns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_home_concerns_locales" ADD CONSTRAINT "home_blocks_home_concerns_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_home_concerns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_home_banner" ADD CONSTRAINT "home_blocks_home_banner_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_home_banner" ADD CONSTRAINT "home_blocks_home_banner_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_home_banner_locales" ADD CONSTRAINT "home_blocks_home_banner_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_home_banner"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_home_reviews" ADD CONSTRAINT "home_blocks_home_reviews_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_home_reviews_locales" ADD CONSTRAINT "home_blocks_home_reviews_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_home_reviews"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_home_brands" ADD CONSTRAINT "home_blocks_home_brands_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_home_brands_locales" ADD CONSTRAINT "home_blocks_home_brands_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_home_brands"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_home_faq" ADD CONSTRAINT "home_blocks_home_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_home_faq_locales" ADD CONSTRAINT "home_blocks_home_faq_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_home_faq"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "home_slides_order_idx" ON "home_slides" USING btree ("_order");
  CREATE INDEX "home_slides_parent_id_idx" ON "home_slides" USING btree ("_parent_id");
  CREATE INDEX "home_slides_image_idx" ON "home_slides" USING btree ("image_id");
  CREATE INDEX "home_slides_image_mobile_idx" ON "home_slides" USING btree ("image_mobile_id");
  CREATE UNIQUE INDEX "home_slides_locales_locale_parent_id_unique" ON "home_slides_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_slides_locales_parent_id_idx" ON "home_slides_locales" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_home_benefits_items_order_idx" ON "home_blocks_home_benefits_items" USING btree ("_order");
  CREATE INDEX "home_blocks_home_benefits_items_parent_id_idx" ON "home_blocks_home_benefits_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "home_blocks_home_benefits_items_locales_locale_parent_id_uni" ON "home_blocks_home_benefits_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_blocks_home_benefits_items_locales_parent_id_idx" ON "home_blocks_home_benefits_items_locales" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_home_benefits_order_idx" ON "home_blocks_home_benefits" USING btree ("_order");
  CREATE INDEX "home_blocks_home_benefits_parent_id_idx" ON "home_blocks_home_benefits" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_home_benefits_path_idx" ON "home_blocks_home_benefits" USING btree ("_path");
  CREATE INDEX "home_blocks_home_categories_order_idx" ON "home_blocks_home_categories" USING btree ("_order");
  CREATE INDEX "home_blocks_home_categories_parent_id_idx" ON "home_blocks_home_categories" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_home_categories_path_idx" ON "home_blocks_home_categories" USING btree ("_path");
  CREATE UNIQUE INDEX "home_blocks_home_categories_locales_locale_parent_id_unique" ON "home_blocks_home_categories_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_blocks_home_categories_locales_parent_id_idx" ON "home_blocks_home_categories_locales" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_home_products_order_idx" ON "home_blocks_home_products" USING btree ("_order");
  CREATE INDEX "home_blocks_home_products_parent_id_idx" ON "home_blocks_home_products" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_home_products_path_idx" ON "home_blocks_home_products" USING btree ("_path");
  CREATE UNIQUE INDEX "home_blocks_home_products_locales_locale_parent_id_unique" ON "home_blocks_home_products_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_blocks_home_products_locales_parent_id_idx" ON "home_blocks_home_products_locales" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_home_concerns_order_idx" ON "home_blocks_home_concerns" USING btree ("_order");
  CREATE INDEX "home_blocks_home_concerns_parent_id_idx" ON "home_blocks_home_concerns" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_home_concerns_path_idx" ON "home_blocks_home_concerns" USING btree ("_path");
  CREATE UNIQUE INDEX "home_blocks_home_concerns_locales_locale_parent_id_unique" ON "home_blocks_home_concerns_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_blocks_home_concerns_locales_parent_id_idx" ON "home_blocks_home_concerns_locales" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_home_banner_order_idx" ON "home_blocks_home_banner" USING btree ("_order");
  CREATE INDEX "home_blocks_home_banner_parent_id_idx" ON "home_blocks_home_banner" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_home_banner_path_idx" ON "home_blocks_home_banner" USING btree ("_path");
  CREATE INDEX "home_blocks_home_banner_image_idx" ON "home_blocks_home_banner" USING btree ("image_id");
  CREATE UNIQUE INDEX "home_blocks_home_banner_locales_locale_parent_id_unique" ON "home_blocks_home_banner_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_blocks_home_banner_locales_parent_id_idx" ON "home_blocks_home_banner_locales" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_home_reviews_order_idx" ON "home_blocks_home_reviews" USING btree ("_order");
  CREATE INDEX "home_blocks_home_reviews_parent_id_idx" ON "home_blocks_home_reviews" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_home_reviews_path_idx" ON "home_blocks_home_reviews" USING btree ("_path");
  CREATE UNIQUE INDEX "home_blocks_home_reviews_locales_locale_parent_id_unique" ON "home_blocks_home_reviews_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_blocks_home_reviews_locales_parent_id_idx" ON "home_blocks_home_reviews_locales" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_home_brands_order_idx" ON "home_blocks_home_brands" USING btree ("_order");
  CREATE INDEX "home_blocks_home_brands_parent_id_idx" ON "home_blocks_home_brands" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_home_brands_path_idx" ON "home_blocks_home_brands" USING btree ("_path");
  CREATE UNIQUE INDEX "home_blocks_home_brands_locales_locale_parent_id_unique" ON "home_blocks_home_brands_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_blocks_home_brands_locales_parent_id_idx" ON "home_blocks_home_brands_locales" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_home_faq_order_idx" ON "home_blocks_home_faq" USING btree ("_order");
  CREATE INDEX "home_blocks_home_faq_parent_id_idx" ON "home_blocks_home_faq" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_home_faq_path_idx" ON "home_blocks_home_faq" USING btree ("_path");
  CREATE UNIQUE INDEX "home_blocks_home_faq_locales_locale_parent_id_unique" ON "home_blocks_home_faq_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_blocks_home_faq_locales_parent_id_idx" ON "home_blocks_home_faq_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "home_slides" CASCADE;
  DROP TABLE "home_slides_locales" CASCADE;
  DROP TABLE "home_blocks_home_benefits_items" CASCADE;
  DROP TABLE "home_blocks_home_benefits_items_locales" CASCADE;
  DROP TABLE "home_blocks_home_benefits" CASCADE;
  DROP TABLE "home_blocks_home_categories" CASCADE;
  DROP TABLE "home_blocks_home_categories_locales" CASCADE;
  DROP TABLE "home_blocks_home_products" CASCADE;
  DROP TABLE "home_blocks_home_products_locales" CASCADE;
  DROP TABLE "home_blocks_home_concerns" CASCADE;
  DROP TABLE "home_blocks_home_concerns_locales" CASCADE;
  DROP TABLE "home_blocks_home_banner" CASCADE;
  DROP TABLE "home_blocks_home_banner_locales" CASCADE;
  DROP TABLE "home_blocks_home_reviews" CASCADE;
  DROP TABLE "home_blocks_home_reviews_locales" CASCADE;
  DROP TABLE "home_blocks_home_brands" CASCADE;
  DROP TABLE "home_blocks_home_brands_locales" CASCADE;
  DROP TABLE "home_blocks_home_faq" CASCADE;
  DROP TABLE "home_blocks_home_faq_locales" CASCADE;
  ALTER TABLE "trust_icons" ALTER COLUMN "icon" SET DATA TYPE text;
  ALTER TABLE "trust_icons" ALTER COLUMN "icon" SET DEFAULT 'check'::text;
  DROP TYPE "public"."enum_trust_icons_icon";
  CREATE TYPE "public"."enum_trust_icons_icon" AS ENUM('check', 'flask', 'doctor', 'leaf', 'recycle', 'heart', 'drop', 'sun', 'truck', 'shield');
  ALTER TABLE "trust_icons" ALTER COLUMN "icon" SET DEFAULT 'check'::"public"."enum_trust_icons_icon";
  ALTER TABLE "trust_icons" ALTER COLUMN "icon" SET DATA TYPE "public"."enum_trust_icons_icon" USING "icon"::"public"."enum_trust_icons_icon";
  ALTER TABLE "home" DROP COLUMN "slide_seconds";
  DROP TYPE "public"."enum_home_blocks_home_benefits_items_icon";
  DROP TYPE "public"."enum_home_blocks_home_products_source";
  DROP TYPE "public"."enum_home_blocks_home_products_layout";`)
}
