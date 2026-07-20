import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * The `20260720_031621_localization` migration backfilled the `footer`
 * collection's now-localized CTA fields (`ctaTitle`, `ctaDescription`,
 * `ctaLink.url`, `ctaLink.label`) into `footer_locales`, but never dropped
 * the original shared columns from the base `footer` table. This left
 * `footer.cta_title`/`cta_description`/`cta_link_url`/`cta_link_label` as
 * orphaned, unused columns that drift from the current (localized) schema.
 * Data has already been copied to `footer_locales` — safe to drop here.
 */
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "footer" DROP COLUMN IF EXISTS "cta_title";
  ALTER TABLE "footer" DROP COLUMN IF EXISTS "cta_description";
  ALTER TABLE "footer" DROP COLUMN IF EXISTS "cta_link_url";
  ALTER TABLE "footer" DROP COLUMN IF EXISTS "cta_link_label";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "footer" ADD COLUMN "cta_title" varchar;
  ALTER TABLE "footer" ADD COLUMN "cta_description" varchar;
  ALTER TABLE "footer" ADD COLUMN "cta_link_url" varchar;
  ALTER TABLE "footer" ADD COLUMN "cta_link_label" varchar;

  UPDATE "footer" f SET
    "cta_title" = fl."cta_title",
    "cta_description" = fl."cta_description",
    "cta_link_url" = fl."cta_link_url",
    "cta_link_label" = fl."cta_link_label"
  FROM "footer_locales" fl
  WHERE fl."_parent_id" = f."id" AND fl."_locale" = 'en';`)
}
