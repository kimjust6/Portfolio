"use client";

import { useActiveSection } from "@/app/context/active-section-context";
import { links } from "@/lib/data";
import clsx from "clsx";
import { motion } from "framer-motion";
import Link from "next/link";
import ThemeToggle from "./theme-toggle";

const Navigation = () => {
    const { activeSection, setActiveSection, setTimeOfLastClick } =
        useActiveSection();

    return (
        <nav className="flex w-screen flex-row justify-center">
            <div className="fixed z-100 flex w-screen flex-wrap items-center justify-center rounded-md border border-amber-300 bg-amber-200/95 bg-clip-padding px-4 py-1 text-lg opacity-95 shadow-md shadow-gray-300 backdrop-blur-lg sm:py-2 lg:mt-6 lg:w-fit lg:bg-amber-200/80 lg:shadow-lg dark:border-gray-600 dark:bg-gray-800 dark:shadow-none gap-1">
                <motion.span
                    className="mr-4 lg:hidden"
                    initial={{ y: -100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                >
                    <ThemeToggle />
                </motion.span>
                <ul className="flex flex-wrap items-center justify-center gap-1">
                    {links.map((link) => {
                        return (
                            <motion.li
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
                                    onClick={() => {
                                        setActiveSection(link.name);
                                        const time = Date.now();
                                        setTimeOfLastClick(time);
                                    }}
                                >
                                    {link.name}

                                    {link.name === activeSection && (
                                        <motion.div
                                            layoutId="pill"
                                            transition={{
                                                type: "spring",
                                                stiffness: 380,
                                                duration: 1,
                                                damping: 30,
                                            }}
                                            className="absolute inset-0 -z-10 rounded-lg border border-gray-600 bg-amber-100 dark:bg-gray-900 dark:text-yellow-200"
                                        ></motion.div>
                                    )}
                                </Link>
                            </motion.li>
                        );
                    })}
                </ul>
                <motion.span
                    className="hidden lg:flex"
                    initial={{ y: -100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                >
                    <ThemeToggle />
                </motion.span>
            </div>
        </nav>
    );
};

export default Navigation;
