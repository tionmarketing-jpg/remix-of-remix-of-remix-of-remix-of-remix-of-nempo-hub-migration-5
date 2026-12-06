CREATE OR REPLACE FUNCTION public._run_seed_loader()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  script text;
BEGIN
  SELECT body INTO script FROM public._seed_loader ORDER BY id DESC LIMIT 1;
  IF script IS NULL OR btrim(script) = '' THEN
    RAISE EXCEPTION 'Berkas pemulihan konten belum dimuat';
  END IF;
  EXECUTE script;
  RETURN 'ok';
END;
$$;
REVOKE EXECUTE ON FUNCTION public._run_seed_loader() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public._run_seed_loader() TO service_role;