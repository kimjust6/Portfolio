"use client";

import sendEmail from "@/actions/send-email";
import getErrorMessage from "@/components/utils/errorHandler";
import { collectClientAnalytics } from "@/lib/contact-analytics";
import { socialLinks } from "@/lib/social-links";
import { motion } from "framer-motion";
import { useState } from "react";
import SectionHeading from "./utils/section-heading";
import SubmitBtn from "./utils/submit-btn";
import TurnstileWidget from "./utils/turnstile-widget";

const inputClassName =
    "h-10 rounded-lg border border-gray-400 bg-gray-50 px-4 shadow-md shadow-gray-300 disabled:bg-gray-100 disabled:opacity-70 dark:border-gray-600 dark:bg-gray-700 dark:disabled:bg-gray-800 dark:shadow-none";

const Contact = ({
    turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
}: {
    turnstileSiteKey?: string;
} = {}) => {
    const [emailSent, setEmailSent] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [turnstileToken, setTurnstileToken] = useState("");
    const [turnstileResetKey, setTurnstileResetKey] = useState(0);

    return (
        <section
            id="contact"
            className="flex min-h-[40em] w-screen scroll-m-28 flex-col items-center text-center sm:min-h-[48em]"
        >
            <div>
                <SectionHeading>CONTACT ME</SectionHeading>
            </div>

            <motion.p
                className="mt-2 px-4 text-sm text-gray-700 dark:text-gray-400"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                viewport={{ once: true }}
            >
                Contact me directly at{" "}
                <a
                    className="font-semibold text-indigo-600 underline"
                    href={socialLinks.email}
                >
                    {socialLinks.email.replace(/^mailto:/, "")}
                </a>{" "}
                or through the form below.
            </motion.p>
            <motion.form
                action={async (formData) => {
                    setErrorMessage("");
                    if (turnstileSiteKey && !turnstileToken) {
                        setErrorMessage(
                            "Please complete the bot verification challenge."
                        );
                        return;
                    }
                    try {
                        const result = await sendEmail({
                            name:
                                formData.get("senderName")?.toString() ?? "",
                            email:
                                formData.get("senderEmail")?.toString() ?? "",
                            message:
                                formData.get("senderMessage")?.toString() ?? "",
                            clientAnalytics: collectClientAnalytics(),
                            turnstileToken,
                        });
                        if (result?.error) {
                            setErrorMessage(result.error);
                            setTurnstileToken("");
                            setTurnstileResetKey((prev) => prev + 1);
                            return;
                        }
                        setEmailSent(true);
                    } catch (error) {
                        setErrorMessage(getErrorMessage(error));
                        setTurnstileToken("");
                        setTurnstileResetKey((prev) => prev + 1);
                    }
                }}
                className="mt-10 flex min-w-[min(100%,38rem)] flex-col gap-4 px-8 sm:gap-4"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
            >
                {errorMessage && (
                    <p role="alert" className="text-red-500">
                        Error: {errorMessage}
                    </p>
                )}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <input
                        disabled={emailSent}
                        type="text"
                        name="senderName"
                        aria-label="Your Name"
                        className={inputClassName}
                        placeholder="Your Name"
                        required
                        maxLength={100}
                        autoComplete="name"
                    />
                    <input
                        disabled={emailSent}
                        type="email"
                        name="senderEmail"
                        aria-label="Your Email"
                        className={inputClassName}
                        placeholder="Your Email"
                        required
                        maxLength={320}
                        autoComplete="email"
                    />
                </div>
                <textarea
                    disabled={emailSent}
                    required
                    name="senderMessage"
                    aria-label="Your Message"
                    className="h-80 rounded-lg border border-gray-400 bg-gray-50 p-4 shadow-md shadow-gray-300 disabled:bg-gray-100 disabled:opacity-70 dark:border-gray-600 dark:bg-gray-700 dark:disabled:bg-gray-800 dark:shadow-none"
                    placeholder="Your Message"
                    maxLength={5000}
                />
                <div className="flex flex-col items-end gap-4 sm:flex-row sm:items-center sm:justify-between">
                    {turnstileSiteKey && !emailSent ? (
                        <TurnstileWidget
                            siteKey={turnstileSiteKey}
                            resetKey={turnstileResetKey}
                            onTokenChange={setTurnstileToken}
                            onError={setErrorMessage}
                        />
                    ) : !turnstileSiteKey &&
                        !emailSent &&
                        process.env.NODE_ENV !== "production" ? (
                        <p className="text-xs text-amber-600 dark:text-amber-400">
                            Bot protection is not configured (missing{" "}
                            <code>NEXT_PUBLIC_TURNSTILE_SITE_KEY</code>).
                        </p>
                    ) : (
                        <div />
                    )}
                    <SubmitBtn emailSent={emailSent} />
                </div>
            </motion.form>
        </section>
    );
};

export default Contact;
