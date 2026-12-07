CREATE TABLE "count_saga_progress" (
    "user_id" TEXT PRIMARY KEY REFERENCES "User"("id") ON DELETE CASCADE,
    "revision" INTEGER NOT NULL DEFAULT 1 CHECK ("revision" > 0),
    "snapshot" JSONB NOT NULL CHECK (jsonb_typeof("snapshot") = 'object'),
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE "count_saga_progress" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON "count_saga_progress" FROM PUBLIC;

DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        REVOKE ALL ON "count_saga_progress" FROM anon;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
        REVOKE ALL ON "count_saga_progress" FROM authenticated;
    END IF;
END $$;
