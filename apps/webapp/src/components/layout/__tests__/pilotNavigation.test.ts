import { describe, expect, it } from "bun:test";
import {
  isPilotNavItemActive,
  isPilotSectionActive,
  PILOT_NAV_ITEMS,
  visiblePilotNavItems,
} from "../pilotNavigation";

describe("visiblePilotNavItems", () => {
  it("offers only the two public entry points to anonymous visitors", () => {
    const ids = visiblePilotNavItems(false).map((item) => item.id);
    expect(ids).toEqual(["investor", "onboarding"]);
  });

  it("offers the participant surfaces once a wallet is connected", () => {
    const ids = visiblePilotNavItems(true).map((item) => item.id);
    expect(ids).toEqual([
      "investor",
      "onboarding",
      "ally",
      "reviewWhitelist",
      "reviewEvidence",
    ]);
  });

  it("keeps every item pointed at a route under the pilot section", () => {
    for (const item of PILOT_NAV_ITEMS) {
      expect(item.href.startsWith("/pilot/")).toBe(true);
    }
  });
});

describe("isPilotSectionActive", () => {
  it("is true for any pilot route", () => {
    expect(isPilotSectionActive("/pilot/investor")).toBe(true);
    expect(isPilotSectionActive("/pilot/review/whitelist")).toBe(true);
    expect(isPilotSectionActive("/pilot")).toBe(true);
  });

  it("is false outside the pilot section", () => {
    expect(isPilotSectionActive("/dashboard")).toBe(false);
    expect(isPilotSectionActive("/pilotting")).toBe(false);
    expect(isPilotSectionActive("/")).toBe(false);
  });
});

describe("isPilotNavItemActive", () => {
  const investor = PILOT_NAV_ITEMS[0];
  const evidenceReview = PILOT_NAV_ITEMS[4];

  it("matches the exact route, ignoring a trailing slash", () => {
    expect(isPilotNavItemActive("/pilot/investor", investor)).toBe(true);
    expect(isPilotNavItemActive("/pilot/investor/", investor)).toBe(true);
  });

  it("does not mark a sibling route as active", () => {
    expect(isPilotNavItemActive("/pilot/onboarding", investor)).toBe(false);
    expect(
      isPilotNavItemActive("/pilot/review/whitelist", evidenceReview),
    ).toBe(false);
  });

  it("marks the deeper review routes individually", () => {
    expect(
      isPilotNavItemActive("/pilot/review/whitelist", PILOT_NAV_ITEMS[3]),
    ).toBe(true);
    expect(
      isPilotNavItemActive("/pilot/review/evidence", PILOT_NAV_ITEMS[4]),
    ).toBe(true);
  });
});
