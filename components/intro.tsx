/* eslint-disable react/no-unescaped-entities */
"use client";

import { useActiveSection } from "@/app/context/active-section-context";
import { socialLinks } from "@/lib/social-links";
import * as m from "motion/react-m";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BsDownload, BsEnvelope, BsGithub, BsLinkedin } from "react-icons/bs";

const CvModal = dynamic(() => import("./cv-modal"), { ssr: false });

const Intro = () => {
    const router = useRouter();
    const { setActiveSection } = useActiveSection();
    const [isCvModalOpen, setIsCvModalOpen] = useState(false);
    const [hasOpenedCvModal, setHasOpenedCvModal] = useState(false);

    return (
        <section id="home" className="scroll-m-28">
            <m.div
                className="flex items-center justify-center"
                initial={{ y: -25, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: "spring", delay: 0, duration: 0.25 }}
            >
                <Image
                    priority
                    className="mt-24 rounded-xl border-4 border-zinc-100 shadow-sm shadow-zinc-800 sm:mt-36"
                    src="https://i.imgur.com/R4NkK6G.jpg"
                    width={200}
                    height={300}
                    alt="Justin Kim, Full Stack Developer"
                />
            </m.div>
            <div className="flex w-full justify-center">
                <div className="max-w-xs text-center sm:max-w-2xl">
                    <m.h1
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{
                            type: "spring",
                            delay: 0.05,
                            duration: 0.1,
                        }}
                        className="my-10 font-sans text-2xl sm:text-3xl"
                    >
                        I'm{" "}
                        <span className="font-bold dark:text-yellow-400">
                            Justin
                        </span>
                        , a{" "}
                        <span className="font-bold dark:text-yellow-400">
                            Full Stack Developer{" "}
                        </span>{" "}
                        who is{" "}
                        <span className="italic dark:text-yellow-100">
                            passionate
                        </span>{" "}
                        about creating modern{" "}
                        <span className="italic dark:text-yellow-100">
                            user centered{" "}
                        </span>{" "}
                        web applications.
                    </m.h1>
                    <m.div
                        className="flex flex-col items-center justify-center gap-3 sm:min-w-96 sm:flex-row sm:gap-4"
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{
                            type: "spring",
                            delay: 0.1,
                            duration: 0.1,
                        }}
                    >
                        <m.button
                            className="button_secondary group"
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => {
                                router.push("#contact");
                                setActiveSection("Contact");
                            }}
                        >
                            Contact Me{" "}
                            <BsEnvelope className="transition-all group-hover:translate-x-0.5" />
                        </m.button>
                        <m.button
                            type="button"
                            className="button_primary group"
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => {
                                setHasOpenedCvModal(true);
                                setIsCvModalOpen(true);
                            }}
                        >
                            Download CV{" "}
                            <BsDownload className="transition-all group-hover:translate-y-0.5" />
                        </m.button>

                        <Link
                            href={socialLinks.linkedin}
                            target="_blank"
                        >
                            <m.div
                                className="button_secondary transparent"
                                whileHover={{ scale: 1.07 }}
                                whileTap={{ scale: 0.97 }}
                            >
                                <span className="display">LinkedIn</span>
                                <BsLinkedin
                                    size={20}
                                    className="text-blue-800 dark:text-blue-500"
                                />
                            </m.div>
                        </Link>
                        <Link
                            href={socialLinks.github}
                            target="_blank"
                        >
                            <m.div
                                className="button_secondary transparent"
                                whileHover={{ scale: 1.07 }}
                                whileTap={{ scale: 0.97 }}
                            >
                                <span className="display">GitHub</span>
                                <BsGithub size={20} />
                            </m.div>
                        </Link>
                    </m.div>
                </div>
            </div>
            {hasOpenedCvModal && (
                <CvModal
                    isOpen={isCvModalOpen}
                    onClose={() => setIsCvModalOpen(false)}
                />
            )}
        </section>
    );
};

export default Intro;
