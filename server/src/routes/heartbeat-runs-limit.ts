/**
 * Limit for GET /companies/:companyId/heartbeat-runs.
 *
 * Without a limit the route returned the whole run history: at ~1 000 runs a day that grew past 64 MB, pushed the
 * server over its pm2 memory cap (400 MB) and restarted it, killing every running agent (2026-12-10, three times;
 * the Dashboard, Agents and Inbox pages ask without a limit). A missing or non-single limit now means the most
 * recent DEFAULT_RUNS_LIMIT runs. An explicit limit keeps the route's historical behaviour: clamped to 1..1000,
 * and 200 when it does not parse (or parses to 0).
 */
export const DEFAULT_RUNS_LIMIT = 100;

export function runsListLimit(param: unknown): number {
  if (typeof param !== "string" || param === "") return DEFAULT_RUNS_LIMIT;
  return Math.max(1, Math.min(1000, parseInt(param, 10) || 200));
}
