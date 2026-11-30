-- Block Supabase's public REST/GraphQL API (anon/authenticated roles) from reading or writing app tables.
-- The application connects as the database owner via Prisma, which bypasses RLS.
DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
  END LOOP;
END $$;
