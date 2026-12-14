import { QueryClient } from '@tanstack/react-query';

export const STALE_TIMES = {
  /** Directory & reference data that changes infrequently (classes, faculty, parents, subjects, timetable, criteria) */
  REFERENCE: 5 * 60 * 1000,
  /** Student rosters and class lists */
  ROSTER: 3 * 60 * 1000,
  /** Operational data (attendance, marks, practical scores, Hifz progress, monthly reports) */
  OPERATIONAL: 90 * 1000,
  /** Executive / teacher summary dashboards */
  DASHBOARD: 60 * 1000,
} as const;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: STALE_TIMES.OPERATIONAL,
      gcTime: 15 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});
