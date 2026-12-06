/** Shared admin reads: show cached data between menus and fail early enough for a manual retry. */
export const GGS_ADMIN_QUERY = {
  retry: 1,
  staleTime: 15_000,
  refetchOnWindowFocus: false,
} as const;
