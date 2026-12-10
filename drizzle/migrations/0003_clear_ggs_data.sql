DROP FUNCTION IF EXISTS public.ggs_consume_recommendation_limit(text);
DROP FUNCTION IF EXISTS public.ggs_receive_booking(jsonb, text);
TRUNCATE public.ggs_sales, public.ggs_booking_hits, public.ggs_cms;
COMMENT ON TABLE public.ggs_sales IS 'DEPRECATED: GGS removed';
COMMENT ON TABLE public.ggs_booking_hits IS 'DEPRECATED: GGS removed';
COMMENT ON TABLE public.ggs_cms IS 'DEPRECATED: GGS removed';