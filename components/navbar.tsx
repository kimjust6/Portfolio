"use client";

import { useActiveSection } from "@/app/context/active-section-context";
import { links } from "@/lib/data";
import { scrollToSection } from "@/lib/scroll-to-section";
import clsx from "clsx";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LuMenu, LuX } from "react-icons/lu";
import ThemeToggle from "./theme-toggle";

type SectionName = (typeof links)[number]["name"];

const Navigation = () => {
    const { activeSection, setActiveSection, setTimeOfLastClick } =
        useActiveSection();
    const navBarRef = useRef<HTMLDivElement>(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        if (!isMenuOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsMenuOpen(false);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isMenuOpen]);

    const handleLinkClick = (
        e: React.MouseEvent<HTMLAnchorElement>,
        name: SectionName,
        hash: string
    ) => {
        e.preventDefault();
        setActiveSection(name);
        setTimeOfLastClick(Date.now());
        setIsMenuOpen(false);
        scrollToSection(hash, navBarRef.current);
    };

    return (
        <nav
            aria-label="Primary"
            className="flex w-full flex-row justify-center"
        >
            <div
                ref={navBarRef}
                data-navbar-pill
                className="fixed top-0 inset-x-0 z-100 flex items-center justify-between gap-2 border-b border-amber-300 bg-amber-200/95 bg-clip-padding px-4 py-2 text-lg opacity-95 shadow-md shadow-gray-300 backdrop-blur-lg md:inset-x-auto md:mt-5 md:w-fit md:justify-center md:gap-2 md:rounded-md md:border md:bg-amber-200/80 md:px-5 md:py-2.5 md:text-lg md:shadow-lg lg:mt-6 lg:gap-3 lg:px-6 lg:text-xl dark:border-gray-600 dark:bg-gray-800/95 dark:shadow-none"
            >
                {/* Mobile brand + active section indicator */}
                <Link
                    href="#home"
                    onClick={(e) => handleLinkClick(e, "Home", "#home")}
                    className="flex items-center gap-2 py-1 text-base font-bold tracking-tight text-gray-900 select-none md:hidden dark:text-gray-50"
                >
                    <span>Justin</span>
                    <span
                        aria-hidden="true"
                        className="text-amber-700/60 dark:text-gray-500"
                    >
                        /
                    </span>
                    <span className="rounded-md bg-amber-100/90 px-2 py-0.5 text-xs font-semibold text-gray-800 ring-1 ring-amber-400/50 dark:bg-gray-900/90 dark:text-yellow-200 dark:ring-gray-600">
                        {activeSection}
                    </span>
                </Link>

                {/* Desktop navigation links */}
                <ul className="hidden flex-wrap items-center justify-center gap-1.5 md:flex lg:gap-2">
                    {links.map((link) => {
                        return (
                            <m.li
                                key={link.name}
                                className="relative flex items-center justify-center"
                                initial={{ y: -100, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                            >
                                <Link
                                    href={link.hash}
                                    data-text={link.name}
                                    className={clsx(
                                        "my_navbar mx-2.5 py-1.5 opacity-100 transition-all select-none hover:font-semibold",
                                        activeSection === link.name
                                            ? "font-semibold text-gray-950 dark:text-yellow-200"
                                            : "text-gray-700 dark:text-gray-50"
                                    )}
                                    onClick={(e) =>
                                        handleLinkClick(e, link.name, link.hash)
                                    }
                                >
                                    {link.name}

                                    {link.name === activeSection && (
                                        <m.div
                                            layoutId="pill"
                                            transition={{
                                                type: "spring",
                                                stiffness: 380,
                                                duration: 1,
                                                damping: 30,
                                            }}
                                            className="absolute inset-0 -z-10 rounded-lg border border-gray-600 bg-amber-100 dark:bg-gray-900"
                                        ></m.div>
                                    )}
                                </Link>
                            </m.li>
                        );
                    })}
                </ul>

                {/* Desktop theme toggle */}
                <m.span
                    className="hidden md:ml-1 md:flex md:scale-110"
                    initial={{ y: -100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                >
                    <ThemeToggle />
                </m.span>

                {/* Mobile controls: theme toggle + menu button */}
                <div className="flex items-center gap-2 md:hidden">
                    <ThemeToggle />
                    <button
                        type="button"
                        onClick={() => setIsMenuOpen((prev) => !prev)}
                        aria-label={
                            isMenuOpen
                                ? "Close navigation menu"
                                : "Open navigation menu"
                        }
                        aria-expanded={isMenuOpen}
                        aria-controls="mobile-nav-menu"
                        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-amber-400/70 bg-amber-100/80 text-gray-800 transition-colors hover:bg-amber-100 active:scale-95 dark:border-gray-600 dark:bg-gray-900/80 dark:text-gray-100 dark:hover:bg-gray-900"
                    >
                        {isMenuOpen ? (
                            <LuX size={22} aria-hidden="true" />
                        ) : (
                            <LuMenu size={22} aria-hidden="true" />
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile dropdown menu & backdrop */}
            <AnimatePresence>
                {isMenuOpen && (
                    <>
                        <m.div
                            key="mobile-nav-backdrop"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.18 }}
                            aria-hidden="true"
                            onClick={() => setIsMenuOpen(false)}
                            className="fixed inset-0 z-90 bg-black/25 backdrop-blur-[2px] md:hidden"
                        />
                        <m.div
                            key="mobile-nav-drawer"
                            id="mobile-nav-menu"
                            initial={{ opacity: 0, y: -8, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -8, scale: 0.98 }}
                            transition={{ duration: 0.18, ease: "easeOut" }}
                            className="fixed inset-x-3 top-[68px] z-100 rounded-xl border border-amber-300 bg-amber-100/95 p-2 shadow-xl backdrop-blur-lg md:hidden dark:border-gray-600 dark:bg-gray-800/95"
                        >
                            <ul className="flex flex-col gap-1">
                                {links.map((link) => {
                                    const isActive =
                                        activeSection === link.name;
                                    return (
                                        <li key={link.name}>
                                            <Link
                                                href={link.hash}
                                                onClick={(e) =>
                                                    handleLinkClick(
                                                        e,
                                                        link.name,
                                                        link.hash
                                                    )
                                                }
                                                className={clsx(
                                                    "flex min-h-[44px] items-center justify-between rounded-lg px-4 py-2.5 text-base transition-colors select-none",
                                                    isActive
                                                        ? "border border-amber-400/70 bg-amber-200/90 font-semibold text-gray-950 dark:border-gray-600 dark:bg-gray-900 dark:text-yellow-200"
                                                        : "font-medium text-gray-700 hover:bg-amber-200/50 dark:text-gray-200 dark:hover:bg-gray-700/60"
                                                )}
                                            >
                                                <span>{link.name}</span>
                                                {isActive && (
                                                    <span
                                                        aria-hidden="true"
                                                        className="h-2 w-2 rounded-full bg-amber-600 dark:bg-yellow-300"
                                                    />
                                                )}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </m.div>
                    </>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navigation;
