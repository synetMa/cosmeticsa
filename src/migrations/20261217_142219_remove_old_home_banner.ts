import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "home_locales" CASCADE;
  ALTER TABLE "home" DROP CONSTRAINT "home_hero_image_id_media_id_fk";
  
  DROP INDEX "home_hero_hero_image_idx";
  ALTER TABLE "home" DROP COLUMN "hero_image_id";
  ALTER TABLE "home" DROP COLUMN "hero_button_url";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "home_locales" (
  	"hero_eyebrow" varchar,
  	"hero_title" varchar,
  	"hero_text" varchar,
  	"hero_button_label" varchar,
  	"best_sellers_title" varchar,
  	"best_sellers_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "home" ADD COLUMN "hero_image_id" integer;
  ALTER TABLE "home" ADD COLUMN "hero_button_url" varchar;
  ALTER TABLE "home_locales" ADD CONSTRAINT "home_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "home_locales_locale_parent_id_unique" ON "home_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_locales_parent_id_idx" ON "home_locales" USING btree ("_parent_id");
  ALTER TABLE "home" ADD CONSTRAINT "home_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "home_hero_hero_image_idx" ON "home" USING btree ("hero_image_id");`)
}
