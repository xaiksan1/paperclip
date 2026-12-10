import { describe, expect, it } from "vitest";
import {
  DEFAULT_RUNS_LIMIT,
  runsListLimit,
} from "../routes/heartbeat-runs-limit.js";

// Without a limit, GET /companies/:id/heartbeat-runs returned the whole history (> 64 MB at ~1 000 runs a day),
// pushed the server past its pm2 memory cap and restarted it, killing every running agent (2026-12-10, 3 times).
describe("runsListLimit", () => {
  it("defaults to 100 when no limit is given", () => {
    expect(DEFAULT_RUNS_LIMIT).toBe(100);
    expect(runsListLimit(undefined)).toBe(100);
    expect(runsListLimit("")).toBe(100);
  });

  it("defaults when the limit is not a single value", () => {
    expect(runsListLimit(["10", "60"])).toBe(100);
    expect(runsListLimit({ a: "1" })).toBe(100);
  });

  it("keeps an explicit limit, clamped to 1..1000", () => {
    expect(runsListLimit("50")).toBe(50);
    expect(runsListLimit("0")).toBe(200); // parseInt 0 is falsy: the route's historical fallback
    expect(runsListLimit("-5")).toBe(1);
    expect(runsListLimit("5000")).toBe(1000);
    expect(runsListLimit("abc")).toBe(200);
  });
});
