"use server";

import getErrorHandler from "@/components/utils/errorHandler";
import {
    type ClientSystemAnalytics,
    extractServerAnalytics,
    sanitizeClientAnalytics,
} from "@/lib/contact-analytics";
import {
    formatContactEmail,
    sendContactEmail,
    validateContactInput,
} from "@/lib/mail";
import { createRateLimiter, getClientIp } from "@/lib/rate-limit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { headers } from "next/headers";

const contactRateLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 5,
});

export type SendEmailInput = {
    name: string;
    email: string;
    message: string;
    clientAnalytics?: ClientSystemAnalytics;
    turnstileToken?: string;
};

const sendEmail = async ({
    name,
    email,
    message,
    clientAnalytics,
    turnstileToken,
}: SendEmailInput) => {
    const reqHeaders = await headers();
    const clientIp = getClientIp(reqHeaders);
    const { allowed } = contactRateLimiter(clientIp);
    if (!allowed) {
        return { error: "Too many requests. Please try again later." };
    }

    const turnstileResult = await verifyTurnstileToken({
        token: turnstileToken,
        remoteIp: clientIp,
    });
    if (!turnstileResult.success) {
        return {
            error: "Bot verification failed. Please complete the challenge and try again.",
        };
    }

    const validationError = validateContactInput(email, message, name);
    if (validationError) {
        return { error: validationError };
    }

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();
    const trimmedMessage = message.trim();

    const formatted = formatContactEmail({
        message: trimmedMessage,
        metadata: {
            senderName: trimmedName,
            senderEmail: trimmedEmail,
            receivedAtIso: new Date().toISOString(),
            client: sanitizeClientAnalytics(clientAnalytics),
            server: extractServerAnalytics(reqHeaders),
        },
    });

    try {
        await sendContactEmail({
            replyTo: trimmedEmail,
            subject: formatted.subject,
            text: formatted.text,
            html: formatted.html,
        });
    } catch (error: unknown) {
        console.error("Failed to send contact email:", error);
        return {
            error:
                process.env.NODE_ENV === "production"
                    ? "Failed to send message. Please try again later."
                    : getErrorHandler(error),
        };
    }
};

export default sendEmail;
