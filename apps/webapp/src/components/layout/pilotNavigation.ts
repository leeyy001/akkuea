import {
  ClipboardList,
  FileCheck2,
  Handshake,
  LineChart,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

/**
 * Links into the pilot surfaces under `app/[locale]/pilot/`.
 *
 * The pilot is the near-term product, so its two public entry points (investor
 * dashboard and onboarding request) are listed for every visitor. The ally
 * dashboard and the two review queues are surfaces a signed-in participant
 * acts on, so they are only offered once a wallet is connected. These links
 * are a convenience: the pages and the API keep their own checks, and hiding
 * a link is never treated as access control.
 */
export type PilotNavAudience = "everyone" | "participant";

export type PilotNavItemId =
  "investor" | "onboarding" | "ally" | "reviewWhitelist" | "reviewEvidence";

export type PilotNavLabelKey =
  | "pilotInvestor"
  | "pilotOnboarding"
  | "pilotAlly"
  | "pilotReviewWhitelist"
  | "pilotReviewEvidence";

export interface PilotNavItem {
  id: PilotNavItemId;
  href: string;
  /** Key inside the `Navbar` message namespace. */
  labelKey: PilotNavLabelKey;
  icon: LucideIcon;
  audience: PilotNavAudience;
}

export const PILOT_NAV_ITEMS: readonly PilotNavItem[] = [
  {
    id: "investor",
    href: "/pilot/investor",
    labelKey: "pilotInvestor",
    icon: LineChart,
    audience: "everyone",
  },
  {
    id: "onboarding",
    href: "/pilot/onboarding",
    labelKey: "pilotOnboarding",
    icon: ClipboardList,
    audience: "everyone",
  },
  {
    id: "ally",
    href: "/pilot/ally",
    labelKey: "pilotAlly",
    icon: Handshake,
    audience: "participant",
  },
  {
    id: "reviewWhitelist",
    href: "/pilot/review/whitelist",
    labelKey: "pilotReviewWhitelist",
    icon: ShieldCheck,
    audience: "participant",
  },
  {
    id: "reviewEvidence",
    href: "/pilot/review/evidence",
    labelKey: "pilotReviewEvidence",
    icon: FileCheck2,
    audience: "participant",
  },
];

export function visiblePilotNavItems(isParticipant: boolean): PilotNavItem[] {
  return PILOT_NAV_ITEMS.filter(
    (item) => item.audience === "everyone" || isParticipant,
  );
}

export function isPilotSectionActive(pathname: string): boolean {
  const current = normalizePathname(pathname);
  return current === "/pilot" || current.startsWith("/pilot/");
}

export function isPilotNavItemActive(
  pathname: string,
  item: PilotNavItem,
): boolean {
  return normalizePathname(pathname) === item.href;
}

function normalizePathname(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed.length === 0 ? "/" : trimmed;
}
