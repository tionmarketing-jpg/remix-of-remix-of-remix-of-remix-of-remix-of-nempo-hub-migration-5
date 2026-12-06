DELETE FROM public._seed_loader WHERE body IS NOT NULL;
DROP FUNCTION public._run_seed_loader();
COMMENT ON TABLE public._seed_loader IS 'DEPRECATED: temporary content-restore loader; intentionally empty between restores.';