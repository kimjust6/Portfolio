/* eslint-disable react/no-unescaped-entities */
import { socialLinks } from "@/lib/social-links";
import Image from "next/image";
import Link from "next/link";
import { BsGithub, BsLinkedin } from "react-icons/bs";
import IntroActions from "./intro-actions";
import Reveal from "./utils/reveal";

const Intro = () => {
    return (
        <section id="home" className="scroll-m-28">
            <Reveal className="flex items-center justify-center" index={0}>
                <Image
                    priority
                    className="mt-24 rounded-xl border-4 border-zinc-100 shadow-sm shadow-zinc-800 sm:mt-36"
                    src="https://i.imgur.com/R4NkK6G.jpg"
                    width={200}
                    height={300}
                    alt="Justin Kim, Full Stack Developer"
                />
            </Reveal>
            <div className="flex w-full justify-center">
                <div className="max-w-xs text-center sm:max-w-2xl">
                    <Reveal index={1}>
                        <h1 className="my-10 font-sans text-2xl sm:text-3xl">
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
