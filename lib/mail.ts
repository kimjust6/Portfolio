import { Resend } from "resend";
import type { ContactMetadata } from "./contact-analytics.ts";

export type MailPayload = {
    from: string;
    to: string;
    subject: string;
    replyTo: string;
    text: string;
    html?: string;
};

export type MailTransport = (payload: MailPayload) => Promise<void>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 320;
const MAX_MESSAGE_LENGTH = 5000;

export function validateContactInput(
    email: unknown,
    message: unknown,
    name?: unknown
): string | null {
    if (name !== undefined) {
        if (typeof name !== "string" || !name.trim()) {
            return "Please provide your name.";
        }
        if (name.trim().length > MAX_NAME_LENGTH) {
            return `Name must be ${MAX_NAME_LENGTH} characters or fewer.`;
        }
    }
    if (typeof email !== "string" || !email.trim()) {
        return "Please provide an email address.";
    }
    if (
        email.trim().length > MAX_EMAIL_LENGTH ||
        !EMAIL_REGEX.test(email.trim())
    ) {
        return "Please provide a valid email address.";
    }
    if (typeof message !== "string" || !message.trim()) {
        return "Please provide a message.";
    }
    if (message.trim().length > MAX_MESSAGE_LENGTH) {
        return `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`;
    }
    return null;
}

function escapeHtml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function sanitizeHeaderValue(value: string): string {
    return value.replace(/[\r\n]+/g, " ").trim();
}

type AnalyticsRow = [label: string, value: string];

function buildAnalyticsRows(metadata: ContactMetadata): AnalyticsRow[] {
    const rows: AnalyticsRow[] = [];
    const { server, client } = metadata;

    if (server?.ip) rows.push(["IP Address", server.ip]);
    if (server?.location) rows.push(["Location (Edge)", server.location]);
    if (server?.browser || server?.os || server?.deviceType) {
        const summary = [server.browser, server.os, server.deviceType]
            .filter(Boolean)
            .join(" · ");
        if (summary) rows.push(["Client (UA)", summary]);
    }
    if (client?.platform) rows.push(["Platform", client.platform]);
    if (client?.timezone || server?.vercelTimezone) {
        rows.push([
            "Timezone",
            client?.timezone || server?.vercelTimezone || "",
        ]);
    }
    if (client?.localTime) rows.push(["Sender Local Time", client.localTime]);
    if (client?.screen) rows.push(["Screen", client.screen]);
    if (client?.viewport) rows.push(["Viewport", client.viewport]);
    if (client?.colorScheme) rows.push(["Color Scheme", client.colorScheme]);
    if (client?.language || client?.languages?.length) {
        const langs = client.languages?.length
            ? client.languages.join(", ")
            : client.language;
        if (langs) rows.push(["Languages", langs]);
    } else if (server?.acceptLanguage) {
        rows.push(["Accept-Language", server.acceptLanguage]);
    }
    if (client?.hardwareConcurrency || client?.deviceMemoryGb) {
        const hw = [
            client.hardwareConcurrency
                ? `${client.hardwareConcurrency} cores`
                : null,
            client.deviceMemoryGb ? `${client.deviceMemoryGb} GB RAM` : null,
        ]
            .filter(Boolean)
            .join(", ");
        if (hw) rows.push(["Hardware", hw]);
    }
    if (client?.connectionType) {
        rows.push(["Connection", client.connectionType]);
    }
    if (client?.pageUrl) rows.push(["Page URL", client.pageUrl]);
    if (client?.referrer || server?.refererHeader) {
        rows.push([
            "Referrer",
            client?.referrer || server?.refererHeader || "",
        ]);
    }
    if (server?.userAgent) rows.push(["User-Agent", server.userAgent]);

    return rows;
}

export function formatContactEmail({
    message,
    metadata,
}: {
    message: string;
    metadata: ContactMetadata;
}): { subject: string; text: string; html: string } {
    const cleanName = metadata.senderName
        ? sanitizeHeaderValue(metadata.senderName)
        : undefined;

    const subject = MAIL_CONFIG.subject;

    const senderRows: AnalyticsRow[] = [
        ...(cleanName ? ([["Name", cleanName]] as AnalyticsRow[]) : []),
        ["Email", metadata.senderEmail],
        ["Received (UTC)", metadata.receivedAtIso],
    ];
    const analyticsRows = buildAnalyticsRows(metadata);

    const textLines = [
        "=== SENDER ===",
        ...senderRows.map(([k, v]) => `${k}: ${v}`),
        "",
        "=== MESSAGE ===",
        message,
        "",
        "=== SYSTEM & REQUEST ANALYTICS ===",
        ...(analyticsRows.length > 0
            ? analyticsRows.map(([k, v]) => `${k}: ${v}`)
            : ["No additional analytics available."]),
    ];

    const renderHtmlRows = (rows: AnalyticsRow[]) =>
        rows
            .map(
                ([label, value]) =>
                    `<tr><td style="padding:6px 12px 6px 0;color:#6b7280;font-weight:600;vertical-align:top;white-space:nowrap;">${escapeHtml(label)}</td><td style="padding:6px 0;color:#111827;word-break:break-word;">${escapeHtml(value)}</td></tr>`
            )
            .join("");

    const html = `
<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:640px;margin:0 auto;padding:24px;color:#111827;background:#ffffff;">
  <h2 style="margin:0 0 16px;font-size:20px;color:#111827;">New Portfolio Contact Message</h2>
  <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin-bottom:20px;">
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      ${renderHtmlRows(senderRows)}
    </table>
  </div>
  <div style="background:#ffffff;border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin-bottom:20px;">
    <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#6b7280;margin-bottom:8px;">Message</div>
    <div style="font-size:15px;line-height:1.6;white-space:pre-wrap;color:#111827;">${escapeHtml(message)}</div>
  </div>
  <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:16px;">
    <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#6b7280;margin-bottom:8px;">System &amp; Request Analytics</div>
    <table style="width:100%;border-collapse:collapse;font-size:13px;">
      ${analyticsRows.length > 0 ? renderHtmlRows(analyticsRows) : `<tr><td style="color:#6b7280;">No additional analytics available.</td></tr>`}
    </table>
  </div>
</div>`.trim();

    return {
        subject,
        text: textLines.join("\n"),
        html,
    };
}

const MAIL_CONFIG = {
    from:
        process.env.CONTACT_FROM_EMAIL ||
        "Justin Kim's Portfolio <onboarding@resend.dev>",
    to: process.env.CONTACT_RECIPIENT_EMAIL || "mletemps@hotmail.com",
    subject: "Message from Portfolio",
} as const;

let resendClient: Resend | null = null;

function getResendClient(): Resend {
    if (!resendClient) {
        resendClient = new Resend(process.env.RESEND_API_KEY);
    }
    return resendClient;
}

const resendTransport: MailTransport = async (payload) => {
    const resend = getResendClient();
    const { error } = await resend.emails.send(payload);
    if (error) {
        throw new Error(error.message || "Failed to send email.");
    }
};

export async function sendContactEmail(
    {
        replyTo,
        text,
        subject,
        html,
    }: { replyTo: string; text: string; subject?: string; html?: string },
    transport: MailTransport = resendTransport
) {
    await transport({
        from: MAIL_CONFIG.from,
        to: MAIL_CONFIG.to,
        subject: subject ?? MAIL_CONFIG.subject,
        replyTo,
        text,
        ...(html ? { html } : {}),
    });
}
