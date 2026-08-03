import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Adds the `legal` collection (localized docs + drafts) and wires `legal_id`
 * into existing polymorphic relationship tables used by links/redirects.
 *
 * Uses IF NOT EXISTS / IF EXISTS so this is safe when schema was already
 * pushed in dev mode.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  DO $$ BEGIN
    CREATE TYPE "public"."enum_legal_status" AS ENUM('draft', 'published');
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  DO $$ BEGIN
    CREATE TYPE "public"."enum__legal_v_version_status" AS ENUM('draft', 'published');
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  DO $$ BEGIN
    CREATE TYPE "public"."enum__legal_v_published_locale" AS ENUM('en', 'es');
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  CREATE TABLE IF NOT EXISTS "legal" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"meta_noindex" boolean DEFAULT true,
  	"meta_nofollow" boolean DEFAULT false,
  	"effective_date" timestamp(3) with time zone,
  	"published_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"deleted_at" timestamp(3) with time zone,
  	"_status" "enum_legal_status" DEFAULT 'draft'
  );

  CREATE TABLE IF NOT EXISTS "legal_locales" (
  	"title" varchar,
  	"content" jsonb,
  	"meta_title" varchar,
  	"meta_image_id" integer,
  	"meta_description" varchar,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "_legal_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_meta_noindex" boolean DEFAULT true,
  	"version_meta_nofollow" boolean DEFAULT false,
  	"version_effective_date" timestamp(3) with time zone,
  	"version_published_at" timestamp(3) with time zone,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_deleted_at" timestamp(3) with time zone,
  	"version__status" "enum__legal_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__legal_v_published_locale",
  	"latest" boolean
  );

  CREATE TABLE IF NOT EXISTS "_legal_v_locales" (
  	"version_title" varchar,
  	"version_content" jsonb,
  	"version_meta_title" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_description" varchar,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );

  ALTER TABLE "pages_rels" ADD COLUMN IF NOT EXISTS "legal_id" integer;
  ALTER TABLE "_pages_v_rels" ADD COLUMN IF NOT EXISTS "legal_id" integer;
  ALTER TABLE "redirects_rels" ADD COLUMN IF NOT EXISTS "legal_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "legal_id" integer;
  ALTER TABLE "header_rels" ADD COLUMN IF NOT EXISTS "legal_id" integer;
  ALTER TABLE "footer_rels" ADD COLUMN IF NOT EXISTS "legal_id" integer;

  DO $$ BEGIN
    ALTER TABLE "legal_locales" ADD CONSTRAINT "legal_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "legal_locales" ADD CONSTRAINT "legal_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."legal"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "_legal_v" ADD CONSTRAINT "_legal_v_parent_id_legal_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."legal"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "_legal_v_locales" ADD CONSTRAINT "_legal_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "_legal_v_locales" ADD CONSTRAINT "_legal_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_legal_v"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  CREATE INDEX IF NOT EXISTS "legal_updated_at_idx" ON "legal" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "legal_created_at_idx" ON "legal" USING btree ("created_at");
  CREATE INDEX IF NOT EXISTS "legal_deleted_at_idx" ON "legal" USING btree ("deleted_at");
  CREATE INDEX IF NOT EXISTS "legal__status_idx" ON "legal" USING btree ("_status");
  CREATE INDEX IF NOT EXISTS "legal_meta_meta_image_idx" ON "legal_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX IF NOT EXISTS "legal_slug_idx" ON "legal_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX IF NOT EXISTS "legal_locales_locale_parent_id_unique" ON "legal_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX IF NOT EXISTS "_legal_v_parent_idx" ON "_legal_v" USING btree ("parent_id");
  CREATE INDEX IF NOT EXISTS "_legal_v_version_version_updated_at_idx" ON "_legal_v" USING btree ("version_updated_at");
  CREATE INDEX IF NOT EXISTS "_legal_v_version_version_created_at_idx" ON "_legal_v" USING btree ("version_created_at");
  CREATE INDEX IF NOT EXISTS "_legal_v_version_version_deleted_at_idx" ON "_legal_v" USING btree ("version_deleted_at");
  CREATE INDEX IF NOT EXISTS "_legal_v_version_version__status_idx" ON "_legal_v" USING btree ("version__status");
  CREATE INDEX IF NOT EXISTS "_legal_v_created_at_idx" ON "_legal_v" USING btree ("created_at");
  CREATE INDEX IF NOT EXISTS "_legal_v_updated_at_idx" ON "_legal_v" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "_legal_v_snapshot_idx" ON "_legal_v" USING btree ("snapshot");
  CREATE INDEX IF NOT EXISTS "_legal_v_published_locale_idx" ON "_legal_v" USING btree ("published_locale");
  CREATE INDEX IF NOT EXISTS "_legal_v_latest_idx" ON "_legal_v" USING btree ("latest");
  CREATE INDEX IF NOT EXISTS "_legal_v_version_meta_version_meta_image_idx" ON "_legal_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE INDEX IF NOT EXISTS "_legal_v_version_version_slug_idx" ON "_legal_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX IF NOT EXISTS "_legal_v_locales_locale_parent_id_unique" ON "_legal_v_locales" USING btree ("_locale","_parent_id");

  DO $$ BEGIN
    ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_legal_fk" FOREIGN KEY ("legal_id") REFERENCES "public"."legal"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_legal_fk" FOREIGN KEY ("legal_id") REFERENCES "public"."legal"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_legal_fk" FOREIGN KEY ("legal_id") REFERENCES "public"."legal"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_legal_fk" FOREIGN KEY ("legal_id") REFERENCES "public"."legal"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_legal_fk" FOREIGN KEY ("legal_id") REFERENCES "public"."legal"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_legal_fk" FOREIGN KEY ("legal_id") REFERENCES "public"."legal"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  CREATE INDEX IF NOT EXISTS "pages_rels_legal_id_idx" ON "pages_rels" USING btree ("legal_id","locale");
  CREATE INDEX IF NOT EXISTS "_pages_v_rels_legal_id_idx" ON "_pages_v_rels" USING btree ("legal_id","locale");
  CREATE INDEX IF NOT EXISTS "redirects_rels_legal_id_idx" ON "redirects_rels" USING btree ("legal_id");
  CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_legal_id_idx" ON "payload_locked_documents_rels" USING btree ("legal_id");
  CREATE INDEX IF NOT EXISTS "header_rels_legal_id_idx" ON "header_rels" USING btree ("legal_id");
  CREATE INDEX IF NOT EXISTS "footer_rels_legal_id_idx" ON "footer_rels" USING btree ("legal_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "pages_rels" DROP CONSTRAINT IF EXISTS "pages_rels_legal_fk";
  ALTER TABLE "_pages_v_rels" DROP CONSTRAINT IF EXISTS "_pages_v_rels_legal_fk";
  ALTER TABLE "redirects_rels" DROP CONSTRAINT IF EXISTS "redirects_rels_legal_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_legal_fk";
  ALTER TABLE "header_rels" DROP CONSTRAINT IF EXISTS "header_rels_legal_fk";
  ALTER TABLE "footer_rels" DROP CONSTRAINT IF EXISTS "footer_rels_legal_fk";

  DROP INDEX IF EXISTS "pages_rels_legal_id_idx";
  DROP INDEX IF EXISTS "_pages_v_rels_legal_id_idx";
  DROP INDEX IF EXISTS "redirects_rels_legal_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_legal_id_idx";
  DROP INDEX IF EXISTS "header_rels_legal_id_idx";
  DROP INDEX IF EXISTS "footer_rels_legal_id_idx";

  ALTER TABLE "pages_rels" DROP COLUMN IF EXISTS "legal_id";
  ALTER TABLE "_pages_v_rels" DROP COLUMN IF EXISTS "legal_id";
  ALTER TABLE "redirects_rels" DROP COLUMN IF EXISTS "legal_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "legal_id";
  ALTER TABLE "header_rels" DROP COLUMN IF EXISTS "legal_id";
  ALTER TABLE "footer_rels" DROP COLUMN IF EXISTS "legal_id";

  DROP TABLE IF EXISTS "_legal_v_locales" CASCADE;
  DROP TABLE IF EXISTS "_legal_v" CASCADE;
  DROP TABLE IF EXISTS "legal_locales" CASCADE;
  DROP TABLE IF EXISTS "legal" CASCADE;

  DROP TYPE IF EXISTS "public"."enum__legal_v_published_locale";
  DROP TYPE IF EXISTS "public"."enum__legal_v_version_status";
  DROP TYPE IF EXISTS "public"."enum_legal_status";
  `)
}
