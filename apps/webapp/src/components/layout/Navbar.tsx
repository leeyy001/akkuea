"use client";

import { usePathname } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import {
  ChevronDown,
  Menu,
  X,
  Building2,
  LayoutDashboard,
  Store,
  Landmark,
  Rocket,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useGameWallet } from "@/components/auth/hooks";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { WalletStatusWidget } from "@/components/layout/WalletStatusWidget";
import { LanguageSelector } from "@/components/layout/LanguageSelector";
import {
  isPilotNavItemActive,
  isPilotSectionActive,
  visiblePilotNavItems,
} from "@/components/layout/pilotNavigation";

export function Navbar() {
  const pathname = usePathname();
  const { isConnected } = useGameWallet();
  useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pilotMenuOpen, setPilotMenuOpen] = useState(false);
  const pilotMenuRef = useRef<HTMLDivElement>(null);
  const pilotButtonRef = useRef<HTMLButtonElement>(null);
  const t = useTranslations("Navbar");

  const navigation = [
    { name: t("dashboard"), href: "/dashboard", icon: LayoutDashboard },
    { name: t("marketplace"), href: "/marketplace", icon: Store },
    { name: t("tokenize"), href: "/tokenize", icon: Building2 },
    { name: t("lending"), href: "/lending", icon: Landmark },
  ];
  const pilotItems = visiblePilotNavItems(isConnected);
  const pilotSectionActive = isPilotSectionActive(pathname);

  useEffect(() => {
    if (!pilotMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!pilotMenuRef.current?.contains(event.target as Node)) {
        setPilotMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setPilotMenuOpen(false);
      pilotButtonRef.current?.focus();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [pilotMenuOpen]);

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="fixed top-0 left-0 right-0 z-50 glass border-b border-[#262626]"
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <BrandLogo animateIcon textClassName="hidden sm:block" />

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "relative px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 cursor-pointer",
                    isActive
                      ? "text-white"
                      : "text-neutral-500 hover:text-white",
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="navbar-active"
                      className="absolute inset-0 bg-[#1a1a1a] rounded-md border border-[#262626]"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 30,
                      }}
                    />
                  )}
                  <span className="relative flex items-center gap-1.5">
                    <item.icon className="w-3.5 h-3.5" />
                    {item.name}
                  </span>
                </Link>
              );
            })}

            <div className="mx-1 h-4 w-px bg-[#262626]" aria-hidden="true" />

            {/* Pilot entry points */}
            <div ref={pilotMenuRef} className="relative">
              <button
                ref={pilotButtonRef}
                type="button"
                aria-expanded={pilotMenuOpen}
                aria-controls="pilot-nav-menu"
                onClick={() => setPilotMenuOpen((open) => !open)}
                className={cn(
                  "px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 cursor-pointer",
                  pilotSectionActive
                    ? "text-white bg-[#1a1a1a] border border-[#262626]"
                    : "text-neutral-500 hover:text-white",
                )}
              >
                <span className="flex items-center gap-1.5">
                  <Rocket className="w-3.5 h-3.5" />
                  {t("pilot")}
                  <ChevronDown
                    className={cn(
                      "w-3 h-3 transition-transform duration-200",
                      pilotMenuOpen && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </span>
              </button>

              <AnimatePresence>
                {pilotMenuOpen && (
                  <motion.div
                    id="pilot-nav-menu"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 top-full mt-2 w-60 rounded-md border border-[#262626] bg-[#0b0b0b] p-1 shadow-xl"
                  >
                    {pilotItems.map((item) => {
                      const isActive = isPilotNavItemActive(pathname, item);
                      return (
                        <Link
                          key={item.id}
                          href={item.href}
                          onClick={() => setPilotMenuOpen(false)}
                          aria-current={isActive ? "page" : undefined}
                          className={cn(
                            "flex items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer",
                            isActive
                              ? "bg-[#1a1a1a] text-white border border-[#262626]"
                              : "text-neutral-500 hover:text-white hover:bg-[#1a1a1a]/50",
                          )}
                        >
                          <item.icon className="w-3.5 h-3.5" />
                          {t(item.labelKey)}
                        </Link>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2">
            <LanguageSelector />
            <WalletStatusWidget />

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-md text-neutral-500 hover:text-white hover:bg-[#1a1a1a] transition-colors cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden border-t border-[#262626] overflow-hidden"
            >
              <div className="py-3 space-y-1">
                {navigation.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer",
                        isActive
                          ? "bg-[#1a1a1a] text-white border border-[#262626]"
                          : "text-neutral-500 hover:text-white hover:bg-[#1a1a1a]/50",
                      )}
                    >
                      <item.icon className="w-4 h-4" />
                      {item.name}
                    </Link>
                  );
                })}

                <div className="my-2 h-px bg-[#262626]" aria-hidden="true" />

                <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-600">
                  {t("pilot")}
                </p>

                {pilotItems.map((item) => {
                  const isActive = isPilotNavItemActive(pathname, item);
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer",
                        isActive
                          ? "bg-[#1a1a1a] text-white border border-[#262626]"
                          : "text-neutral-500 hover:text-white hover:bg-[#1a1a1a]/50",
                      )}
                    >
                      <item.icon className="w-4 h-4" />
                      {t(item.labelKey)}
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </motion.header>
  );
}
