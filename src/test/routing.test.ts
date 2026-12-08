import { describe, expect, it } from "vitest";
import { formatDistance, formatDuration } from "@/lib/routing";

describe("walking estimates", () => {
  it("formats distance", () => { expect(formatDistance(432)).toBe("430 m"); expect(formatDistance(1520)).toBe("1.5 km"); });
  it("rounds to at least one minute", () => { expect(formatDuration(20)).toBe("1 min"); expect(formatDuration(600)).toBe("10 min"); });
});
