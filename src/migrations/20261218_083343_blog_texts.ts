import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "listings_locales" ADD COLUMN "blog_title" varchar;
  ALTER TABLE "listings_locales" ADD COLUMN "blog_text" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "listings_locales" DROP COLUMN "blog_title";
  ALTER TABLE "listings_locales" DROP COLUMN "blog_text";`)
}
