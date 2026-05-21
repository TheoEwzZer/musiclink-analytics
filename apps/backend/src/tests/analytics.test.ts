import { describe, expect, it } from "vitest";
import { createAnalyticsService } from "../services/analytics";

describe("buildContinuousSeries", () => {
  const service = createAnalyticsService({} as never);

  it("génère 30 points consécutifs avec les bonnes dates", () => {
    const now = new Date("2026-05-19T12:00:00Z");
    const series = service.buildContinuousSeries([], 30, now);
    expect(series).toHaveLength(30);
    expect(series[0]?.date).toBe("2026-04-20");
    expect(series[29]?.date).toBe("2026-05-19");
    for (const p of series) {
      expect(p.views).toBe(0);
      expect(p.clicks).toBe(0);
    }
  });

  it("remplit les trous avec zéros", () => {
    const now = new Date("2026-05-19T12:00:00Z");
    const series = service.buildContinuousSeries(
      [
        { date: "2026-05-19", views: 5, clicks: 2 },
        { date: "2026-05-15", views: 1, clicks: 0 },
      ],
      30,
      now,
    );
    expect(series).toHaveLength(30);
    const lookup = Object.fromEntries(series.map((p) => [p.date, p]));
    expect(lookup["2026-05-19"]).toEqual({
      date: "2026-05-19",
      views: 5,
      clicks: 2,
    });
    expect(lookup["2026-05-15"]).toEqual({
      date: "2026-05-15",
      views: 1,
      clicks: 0,
    });
    expect(lookup["2026-05-10"]).toEqual({
      date: "2026-05-10",
      views: 0,
      clicks: 0,
    });
  });
});
