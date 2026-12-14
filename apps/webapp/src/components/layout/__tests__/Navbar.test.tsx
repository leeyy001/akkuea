import "@/test/setup-dom";
import { afterEach, describe, expect, it, mock } from "bun:test";
import { cleanup, fireEvent } from "@testing-library/react";
import {
  createElement,
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import axe from "axe-core";
import { renderWithIntl as render } from "@/test/renderWithIntl";

/**
 * These mocks keep the test on the navigation wiring rather than on the
 * chrome around it: the header renders the locale switcher, the wallet widget
 * and the brand mark, none of which decide whether a pilot link exists.
 */
let currentPath = "/";
let walletConnected = false;

function anchor(props: HTMLAttributes<HTMLAnchorElement> & { href?: string }) {
  return createElement("a", props, props.children);
}

const MOTION_ONLY_PROPS = new Set([
  "initial",
  "animate",
  "exit",
  "transition",
  "layoutId",
  "whileHover",
  "whileTap",
  "variants",
]);

const passthrough = (tag: "header" | "div") =>
  forwardRef<
    HTMLElement,
    HTMLAttributes<HTMLElement> & Record<string, unknown>
  >(function Passthrough({ children, ...props }, ref) {
    const htmlProps = Object.fromEntries(
      Object.entries(props).filter(([key]) => !MOTION_ONLY_PROPS.has(key)),
    );
    return createElement(tag, { ...htmlProps, ref }, children as ReactNode);
  });

mock.module("framer-motion", () => ({
  motion: { header: passthrough("header"), div: passthrough("div") },
  AnimatePresence: ({ children }: { children: ReactNode }) => children,
}));

mock.module("@/i18n/routing", () => ({
  Link: anchor,
  usePathname: () => currentPath,
}));

mock.module("@/context/ThemeContext", () => ({
  useTheme: () => ({
    theme: "dark",
    toggleTheme: () => {},
    setTheme: () => {},
  }),
}));

mock.module("@/components/auth/hooks", () => ({
  useGameWallet: () => ({
    isConnected: walletConnected,
    wallet: { address: "", balance: "0" },
  }),
}));

mock.module("@/components/layout/WalletStatusWidget", () => ({
  WalletStatusWidget: () => null,
}));
mock.module("@/components/layout/LanguageSelector", () => ({
  LanguageSelector: () => null,
}));
mock.module("@/components/layout/BrandLogo", () => ({
  BrandLogo: () => null,
}));

const { Navbar } = await import("../Navbar");

afterEach(() => {
  cleanup();
  currentPath = "/";
  walletConnected = false;
});

type Rendered = ReturnType<typeof render>;

function openPilotMenu(view: Rendered) {
  fireEvent.click(view.getByRole("button", { name: /pilot/i }));
}

describe("Navbar pilot entry points", () => {
  it("offers the investor dashboard and the onboarding request to every visitor", () => {
    const view = render(<Navbar />);
    openPilotMenu(view);

    expect(
      view.container.querySelector('a[href="/pilot/investor"]'),
    ).not.toBeNull();
    expect(
      view.container.querySelector('a[href="/pilot/onboarding"]'),
    ).not.toBeNull();
  });

  it("hides the ally and review surfaces until a wallet is connected", () => {
    const view = render(<Navbar />);
    openPilotMenu(view);

    expect(view.container.querySelector('a[href="/pilot/ally"]')).toBeNull();
    expect(
      view.container.querySelector('a[href="/pilot/review/whitelist"]'),
    ).toBeNull();
    expect(
      view.container.querySelector('a[href="/pilot/review/evidence"]'),
    ).toBeNull();
  });

  it("shows the ally and review surfaces once a wallet is connected", () => {
    walletConnected = true;
    const view = render(<Navbar />);
    openPilotMenu(view);

    expect(
      view.container.querySelector('a[href="/pilot/ally"]'),
    ).not.toBeNull();
    expect(
      view.container.querySelector('a[href="/pilot/review/whitelist"]'),
    ).not.toBeNull();
    expect(
      view.container.querySelector('a[href="/pilot/review/evidence"]'),
    ).not.toBeNull();
  });

  it("marks the active pilot route without marking its siblings", () => {
    currentPath = "/pilot/onboarding";
    const view = render(<Navbar />);
    openPilotMenu(view);

    const active = view.container.querySelector('a[href="/pilot/onboarding"]');
    const sibling = view.container.querySelector('a[href="/pilot/investor"]');

    expect(active?.getAttribute("aria-current")).toBe("page");
    expect(sibling?.getAttribute("aria-current")).toBeNull();
  });

  it("keeps the same entry points in the mobile menu", () => {
    const view = render(<Navbar />);
    fireEvent.click(view.getByRole("button", { name: /toggle menu/i }));

    expect(
      view.container.querySelector('a[href="/pilot/investor"]'),
    ).not.toBeNull();
    expect(
      view.container.querySelector('a[href="/pilot/onboarding"]'),
    ).not.toBeNull();
    expect(view.container.querySelector('a[href="/pilot/ally"]')).toBeNull();
  });

  it("closes the pilot menu on Escape and returns focus to the trigger", () => {
    const view = render(<Navbar />);
    openPilotMenu(view);

    const trigger = view.getByRole("button", { name: /pilot/i });
    fireEvent.keyDown(document, { key: "Escape" });

    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);
  });

  it("has no critical axe violations with the menu open", async () => {
    const view = render(<Navbar />);
    openPilotMenu(view);

    const results = await axe.run(view.container, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] },
    });
    const criticalViolations = results.violations.filter(
      (violation) => violation.impact === "critical",
    );

    expect(criticalViolations).toHaveLength(0);
  });
});
