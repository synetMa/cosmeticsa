import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "store" ADD COLUMN "icon_id" integer;
  ALTER TABLE "store" ADD CONSTRAINT "store_icon_id_media_id_fk" FOREIGN KEY ("icon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "store_icon_idx" ON "store" USING btree ("icon_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "store" DROP CONSTRAINT "store_icon_id_media_id_fk";
  
  DROP INDEX "store_icon_idx";
  ALTER TABLE "store" DROP COLUMN "icon_id";`)
}
