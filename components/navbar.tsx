"use client";

import { useActiveSection } from "@/app/context/active-section-context";
import { links } from "@/lib/data";
import { scrollToSection } from "@/lib/scroll-to-section";
import clsx from "clsx";
import * as m from "motion/react-m";
import Link from "next/link";
import { useRef } from "react";
import ThemeToggle from "./theme-toggle";

const Navigation = () => {
    const { activeSection, setActiveSection, setTimeOfLastClick } =
        useActiveSection();
    const navBarRef = useRef<HTMLDivElement>(null);

    return (
        <nav className="flex w-full flex-row justify-center">
            <div
                ref={navBarRef}
                data-navbar-pill
                className="fixed z-100 flex w-full flex-wrap items-center justify-center rounded-md border border-amber-300 bg-amber-200/95 bg-clip-padding px-4 py-1 text-lg opacity-95 shadow-md shadow-gray-300 backdrop-blur-lg sm:py-2 lg:mt-6 lg:w-fit lg:bg-amber-200/80 lg:shadow-lg dark:border-gray-600 dark:bg-gray-800 dark:shadow-none gap-1"
            >
                <m.span
                    className="mr-4 lg:hidden"
                    initial={{ y: -100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                >
                    <ThemeToggle />
                </m.span>
                <ul className="flex flex-wrap items-center justify-center gap-1">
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
                                        "my_navbar mx-2 py-1 text-gray-700 opacity-100 transition-all select-none hover:font-semibold dark:text-gray-50",
                                        {
                                            "font-semibold text-gray-950":
                                                activeSection === link.name,
                                        }
                                    )}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setActiveSection(link.name);
                                        setTimeOfLastClick(Date.now());
                                        scrollToSection(
                                            link.hash,
                                            navBarRef.current
                                        );
                                    }}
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
                                            className="absolute inset-0 -z-10 rounded-lg border border-gray-600 bg-amber-100 dark:bg-gray-900 dark:text-yellow-200"
                                        ></m.div>
                                    )}
                                </Link>
                            </m.li>
                        );
                    })}
                </ul>
                <m.span
                    className="hidden lg:flex"
                    initial={{ y: -100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                >
                    <ThemeToggle />
                </m.span>
            </div>
        </nav>
    );
};

export default Navigation;
