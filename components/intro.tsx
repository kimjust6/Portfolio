/* eslint-disable react/no-unescaped-entities */
import { socialLinks } from "@/lib/social-links";
import Image from "next/image";
import Link from "next/link";
import { BsGithub, BsLinkedin } from "react-icons/bs";
import IntroActions from "./intro-actions";
import Reveal from "./utils/reveal";

const Intro = () => {
    return (
        <section id="home" className="pt-26 sm:pt-36">
            <Reveal className="flex items-center justify-center" index={0}>
                <div className="relative">
                    {/* Organic blob portrait */}
                    <div className="relative h-56 w-52 overflow-hidden rounded-[58%_42%_54%_46%/44%_52%_48%_56%] shadow-sm sm:h-64 sm:w-60">
                        <Image
                            priority
                            className="h-full w-full object-cover object-top"
                            src="https://i.imgur.com/R4NkK6G.jpg"
                            width={240}
                            height={256}
                            alt="Justin Kim, Full Stack Developer"
                        />
                    </div>

                    {/* Offset organic outline */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-1.5 z-10 -translate-x-1 translate-y-1 -rotate-6 rounded-[46%_54%_44%_56%/56%_44%_56%_44%] border border-zinc-800/80 dark:border-yellow-200/70"
                    />
                </div>
            </Reveal>
            <div className="flex w-full justify-center">
                <div className="max-w-sm px-4 text-center sm:max-w-2xl sm:px-0">
                    <Reveal index={1}>
                        <h1 className="my-7 font-sans text-2xl leading-snug sm:my-10 sm:text-3xl">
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
                        </h1>
                    </Reveal>
                    <Reveal
                        index={2}
                        className="flex flex-col items-center justify-center gap-3 sm:min-w-96 sm:flex-row sm:gap-4"
                    >
                        <IntroActions />
                        <Link
                            href={socialLinks.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="button_secondary transparent transition-transform hover:scale-[1.07] active:scale-[0.97]"
                        >
                            <span className="display">LinkedIn</span>
                            <BsLinkedin
                                size={20}
                                className="text-blue-800 dark:text-blue-500"
                            />
                        </Link>
                        <Link
                            href={socialLinks.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="button_secondary transparent transition-transform hover:scale-[1.07] active:scale-[0.97]"
                        >
                            <span className="display">GitHub</span>
                            <BsGithub size={20} />
                        </Link>
                    </Reveal>
                </div>
            </div>
        </section>
    );
};

export default Intro;
