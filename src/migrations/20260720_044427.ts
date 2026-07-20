import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "search_categories_locales" (
  	"title" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  DROP INDEX "search_slug_idx";
  ALTER TABLE "search_locales" ADD COLUMN "slug" varchar;
  ALTER TABLE "search_locales" ADD COLUMN "meta_title" varchar;
  ALTER TABLE "search_locales" ADD COLUMN "meta_description" varchar;
  ALTER TABLE "search_categories_locales" ADD CONSTRAINT "search_categories_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."search_categories"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "search_categories_locales_locale_parent_id_unique" ON "search_categories_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "search_slug_idx" ON "search_locales" USING btree ("slug","_locale");

  -- Backfill existing "en" data into the new locales tables before dropping the
  -- now-shared columns, so no existing search-index content is lost.
  UPDATE "search_locales" sl SET
    "slug" = s."slug",
    "meta_title" = s."meta_title",
    "meta_description" = s."meta_description"
  FROM "search" s
  WHERE sl."_parent_id" = s."id" AND sl."_locale" = 'en';

  INSERT INTO "search_categories_locales" ("title", "_locale", "_parent_id")
  SELECT "title", 'en', "id" FROM "search_categories" WHERE "title" IS NOT NULL;

  ALTER TABLE "search_categories" DROP COLUMN "title";
  ALTER TABLE "search" DROP COLUMN "slug";
  ALTER TABLE "search" DROP COLUMN "meta_title";
  ALTER TABLE "search" DROP COLUMN "meta_description";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "search_categories_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "search_categories_locales" CASCADE;
  DROP INDEX "search_slug_idx";
  ALTER TABLE "search_categories" ADD COLUMN "title" varchar;
  ALTER TABLE "search" ADD COLUMN "slug" varchar;
  ALTER TABLE "search" ADD COLUMN "meta_title" varchar;
  ALTER TABLE "search" ADD COLUMN "meta_description" varchar;
  CREATE INDEX "search_slug_idx" ON "search" USING btree ("slug");
  ALTER TABLE "search_locales" DROP COLUMN "slug";
  ALTER TABLE "search_locales" DROP COLUMN "meta_title";
  ALTER TABLE "search_locales" DROP COLUMN "meta_description";`)
}
