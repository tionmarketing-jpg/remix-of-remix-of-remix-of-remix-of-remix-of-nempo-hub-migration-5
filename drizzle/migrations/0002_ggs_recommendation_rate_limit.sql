CREATE OR REPLACE FUNCTION public.ggs_consume_recommendation_limit(ip_hash text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  who text;
  hits integer;
BEGIN
  who := 'ai:' || coalesce(nullif(ip_hash, ''), 'unknown');
  IF length(ip_hash) > 64 THEN
    RAISE EXCEPTION 'Tanda pengunjung tidak valid';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext(who));
  SELECT count(*) INTO hits
  FROM public.ggs_booking_hits
  WHERE ggs_booking_hits.ip_hash = who
    AND ggs_booking_hits.created_at > now() - interval '15 minutes';
  IF hits >= 5 THEN
    RETURN false;
  END IF;
  INSERT INTO public.ggs_booking_hits (ip_hash, created_at)
  VALUES (who, now());
  RETURN true;
END;
$function$;
REVOKE ALL ON FUNCTION public.ggs_consume_recommendation_limit(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ggs_consume_recommendation_limit(text) TO service_role;