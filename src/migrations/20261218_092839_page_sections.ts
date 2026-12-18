import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_photo_text_image_side" AS ENUM('start', 'end');
  CREATE TYPE "public"."enum_pages_blocks_photo_text_image_style" AS ENUM('framed', 'edge');
  CREATE TYPE "public"."enum__pages_v_blocks_photo_text_image_side" AS ENUM('start', 'end');
  CREATE TYPE "public"."enum__pages_v_blocks_photo_text_image_style" AS ENUM('framed', 'edge');
  CREATE TABLE "pages_blocks_page_opening" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_page_opening_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_photo_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"image_side" "enum_pages_blocks_photo_text_image_side" DEFAULT 'start',
  	"image_style" "enum_pages_blocks_photo_text_image_style" DEFAULT 'framed',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_photo_text_locales" (
  	"title" varchar,
  	"text" varchar,
  	"signature" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_order_steps_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_order_steps_steps_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_order_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_order_steps_locales" (
  	"title" varchar DEFAULT 'Vous payez quand le colis est entre vos mains',
  	"text" varchar DEFAULT 'Pas de carte bancaire, pas de compte à créer. Voici ce qui se passe après votre commande.',
  	"slip_title" varchar DEFAULT 'Votre commande',
  	"total_label" varchar DEFAULT 'À payer en ligne',
  	"total_value" varchar DEFAULT '0 DH',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_contact_details_details" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"url" varchar
  );
  
  CREATE TABLE "pages_blocks_contact_details_details_locales" (
  	"label" varchar,
  	"value" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_contact_details" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"button_url" varchar,
  	"second_button_url" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_contact_details_locales" (
  	"title" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"second_button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_page_opening" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_page_opening_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_photo_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"image_side" "enum__pages_v_blocks_photo_text_image_side" DEFAULT 'start',
  	"image_style" "enum__pages_v_blocks_photo_text_image_style" DEFAULT 'framed',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_photo_text_locales" (
  	"title" varchar,
  	"text" varchar,
  	"signature" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_order_steps_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_order_steps_steps_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_order_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_order_steps_locales" (
  	"title" varchar DEFAULT 'Vous payez quand le colis est entre vos mains',
  	"text" varchar DEFAULT 'Pas de carte bancaire, pas de compte à créer. Voici ce qui se passe après votre commande.',
  	"slip_title" varchar DEFAULT 'Votre commande',
  	"total_label" varchar DEFAULT 'À payer en ligne',
  	"total_value" varchar DEFAULT '0 DH',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_contact_details_details" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_contact_details_details_locales" (
  	"label" varchar,
  	"value" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_contact_details" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"button_url" varchar,
  	"second_button_url" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_contact_details_locales" (
  	"title" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"second_button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "pages_blocks_page_opening" ADD CONSTRAINT "pages_blocks_page_opening_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_page_opening" ADD CONSTRAINT "pages_blocks_page_opening_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_page_opening_locales" ADD CONSTRAINT "pages_blocks_page_opening_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_page_opening"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_photo_text" ADD CONSTRAINT "pages_blocks_photo_text_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_photo_text" ADD CONSTRAINT "pages_blocks_photo_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_photo_text_locales" ADD CONSTRAINT "pages_blocks_photo_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_photo_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_order_steps_steps" ADD CONSTRAINT "pages_blocks_order_steps_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_order_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_order_steps_steps_locales" ADD CONSTRAINT "pages_blocks_order_steps_steps_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_order_steps_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_order_steps" ADD CONSTRAINT "pages_blocks_order_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_order_steps_locales" ADD CONSTRAINT "pages_blocks_order_steps_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_order_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_contact_details_details" ADD CONSTRAINT "pages_blocks_contact_details_details_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_contact_details"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_contact_details_details_locales" ADD CONSTRAINT "pages_blocks_contact_details_details_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_contact_details_details"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_contact_details" ADD CONSTRAINT "pages_blocks_contact_details_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_contact_details_locales" ADD CONSTRAINT "pages_blocks_contact_details_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_contact_details"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_page_opening" ADD CONSTRAINT "_pages_v_blocks_page_opening_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_page_opening" ADD CONSTRAINT "_pages_v_blocks_page_opening_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_page_opening_locales" ADD CONSTRAINT "_pages_v_blocks_page_opening_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_page_opening"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_photo_text" ADD CONSTRAINT "_pages_v_blocks_photo_text_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_photo_text" ADD CONSTRAINT "_pages_v_blocks_photo_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_photo_text_locales" ADD CONSTRAINT "_pages_v_blocks_photo_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_photo_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_order_steps_steps" ADD CONSTRAINT "_pages_v_blocks_order_steps_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_order_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_order_steps_steps_locales" ADD CONSTRAINT "_pages_v_blocks_order_steps_steps_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_order_steps_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_order_steps" ADD CONSTRAINT "_pages_v_blocks_order_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_order_steps_locales" ADD CONSTRAINT "_pages_v_blocks_order_steps_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_order_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_contact_details_details" ADD CONSTRAINT "_pages_v_blocks_contact_details_details_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_contact_details"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_contact_details_details_locales" ADD CONSTRAINT "_pages_v_blocks_contact_details_details_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_contact_details_details"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_contact_details" ADD CONSTRAINT "_pages_v_blocks_contact_details_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_contact_details_locales" ADD CONSTRAINT "_pages_v_blocks_contact_details_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_contact_details"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_page_opening_order_idx" ON "pages_blocks_page_opening" USING btree ("_order");
  CREATE INDEX "pages_blocks_page_opening_parent_id_idx" ON "pages_blocks_page_opening" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_page_opening_path_idx" ON "pages_blocks_page_opening" USING btree ("_path");
  CREATE INDEX "pages_blocks_page_opening_image_idx" ON "pages_blocks_page_opening" USING btree ("image_id");
  CREATE UNIQUE INDEX "pages_blocks_page_opening_locales_locale_parent_id_unique" ON "pages_blocks_page_opening_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_page_opening_locales_parent_id_idx" ON "pages_blocks_page_opening_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_photo_text_order_idx" ON "pages_blocks_photo_text" USING btree ("_order");
  CREATE INDEX "pages_blocks_photo_text_parent_id_idx" ON "pages_blocks_photo_text" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_photo_text_path_idx" ON "pages_blocks_photo_text" USING btree ("_path");
  CREATE INDEX "pages_blocks_photo_text_image_idx" ON "pages_blocks_photo_text" USING btree ("image_id");
  CREATE UNIQUE INDEX "pages_blocks_photo_text_locales_locale_parent_id_unique" ON "pages_blocks_photo_text_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_photo_text_locales_parent_id_idx" ON "pages_blocks_photo_text_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_order_steps_steps_order_idx" ON "pages_blocks_order_steps_steps" USING btree ("_order");
  CREATE INDEX "pages_blocks_order_steps_steps_parent_id_idx" ON "pages_blocks_order_steps_steps" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_order_steps_steps_locales_locale_parent_id_uniq" ON "pages_blocks_order_steps_steps_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_order_steps_steps_locales_parent_id_idx" ON "pages_blocks_order_steps_steps_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_order_steps_order_idx" ON "pages_blocks_order_steps" USING btree ("_order");
  CREATE INDEX "pages_blocks_order_steps_parent_id_idx" ON "pages_blocks_order_steps" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_order_steps_path_idx" ON "pages_blocks_order_steps" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_order_steps_locales_locale_parent_id_unique" ON "pages_blocks_order_steps_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_order_steps_locales_parent_id_idx" ON "pages_blocks_order_steps_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_contact_details_details_order_idx" ON "pages_blocks_contact_details_details" USING btree ("_order");
  CREATE INDEX "pages_blocks_contact_details_details_parent_id_idx" ON "pages_blocks_contact_details_details" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_contact_details_details_locales_locale_parent_i" ON "pages_blocks_contact_details_details_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_contact_details_details_locales_parent_id_idx" ON "pages_blocks_contact_details_details_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_contact_details_order_idx" ON "pages_blocks_contact_details" USING btree ("_order");
  CREATE INDEX "pages_blocks_contact_details_parent_id_idx" ON "pages_blocks_contact_details" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_contact_details_path_idx" ON "pages_blocks_contact_details" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_contact_details_locales_locale_parent_id_unique" ON "pages_blocks_contact_details_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_contact_details_locales_parent_id_idx" ON "pages_blocks_contact_details_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_page_opening_order_idx" ON "_pages_v_blocks_page_opening" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_page_opening_parent_id_idx" ON "_pages_v_blocks_page_opening" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_page_opening_path_idx" ON "_pages_v_blocks_page_opening" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_page_opening_image_idx" ON "_pages_v_blocks_page_opening" USING btree ("image_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_page_opening_locales_locale_parent_id_unique" ON "_pages_v_blocks_page_opening_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_page_opening_locales_parent_id_idx" ON "_pages_v_blocks_page_opening_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_photo_text_order_idx" ON "_pages_v_blocks_photo_text" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_photo_text_parent_id_idx" ON "_pages_v_blocks_photo_text" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_photo_text_path_idx" ON "_pages_v_blocks_photo_text" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_photo_text_image_idx" ON "_pages_v_blocks_photo_text" USING btree ("image_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_photo_text_locales_locale_parent_id_unique" ON "_pages_v_blocks_photo_text_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_photo_text_locales_parent_id_idx" ON "_pages_v_blocks_photo_text_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_order_steps_steps_order_idx" ON "_pages_v_blocks_order_steps_steps" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_order_steps_steps_parent_id_idx" ON "_pages_v_blocks_order_steps_steps" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_order_steps_steps_locales_locale_parent_id_u" ON "_pages_v_blocks_order_steps_steps_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_order_steps_steps_locales_parent_id_idx" ON "_pages_v_blocks_order_steps_steps_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_order_steps_order_idx" ON "_pages_v_blocks_order_steps" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_order_steps_parent_id_idx" ON "_pages_v_blocks_order_steps" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_order_steps_path_idx" ON "_pages_v_blocks_order_steps" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_order_steps_locales_locale_parent_id_unique" ON "_pages_v_blocks_order_steps_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_order_steps_locales_parent_id_idx" ON "_pages_v_blocks_order_steps_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_details_details_order_idx" ON "_pages_v_blocks_contact_details_details" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_contact_details_details_parent_id_idx" ON "_pages_v_blocks_contact_details_details" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_contact_details_details_locales_locale_paren" ON "_pages_v_blocks_contact_details_details_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_details_details_locales_parent_i_idx" ON "_pages_v_blocks_contact_details_details_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_details_order_idx" ON "_pages_v_blocks_contact_details" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_contact_details_parent_id_idx" ON "_pages_v_blocks_contact_details" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_details_path_idx" ON "_pages_v_blocks_contact_details" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_contact_details_locales_locale_parent_id_uni" ON "_pages_v_blocks_contact_details_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_details_locales_parent_id_idx" ON "_pages_v_blocks_contact_details_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_page_opening" CASCADE;
  DROP TABLE "pages_blocks_page_opening_locales" CASCADE;
  DROP TABLE "pages_blocks_photo_text" CASCADE;
  DROP TABLE "pages_blocks_photo_text_locales" CASCADE;
  DROP TABLE "pages_blocks_order_steps_steps" CASCADE;
  DROP TABLE "pages_blocks_order_steps_steps_locales" CASCADE;
  DROP TABLE "pages_blocks_order_steps" CASCADE;
  DROP TABLE "pages_blocks_order_steps_locales" CASCADE;
  DROP TABLE "pages_blocks_contact_details_details" CASCADE;
  DROP TABLE "pages_blocks_contact_details_details_locales" CASCADE;
  DROP TABLE "pages_blocks_contact_details" CASCADE;
  DROP TABLE "pages_blocks_contact_details_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_page_opening" CASCADE;
  DROP TABLE "_pages_v_blocks_page_opening_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_photo_text" CASCADE;
  DROP TABLE "_pages_v_blocks_photo_text_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_order_steps_steps" CASCADE;
  DROP TABLE "_pages_v_blocks_order_steps_steps_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_order_steps" CASCADE;
  DROP TABLE "_pages_v_blocks_order_steps_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_contact_details_details" CASCADE;
  DROP TABLE "_pages_v_blocks_contact_details_details_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_contact_details" CASCADE;
  DROP TABLE "_pages_v_blocks_contact_details_locales" CASCADE;
  DROP TYPE "public"."enum_pages_blocks_photo_text_image_side";
  DROP TYPE "public"."enum_pages_blocks_photo_text_image_style";
  DROP TYPE "public"."enum__pages_v_blocks_photo_text_image_side";
  DROP TYPE "public"."enum__pages_v_blocks_photo_text_image_style";`)
}
