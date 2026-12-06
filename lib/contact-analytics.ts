import { getClientIp } from "./rate-limit.ts";

export type ClientSystemAnalytics = {
    timezone?: string;
    localTime?: string;
    language?: string;
    languages?: string[];
    platform?: string;
    screen?: string;
    viewport?: string;
    colorScheme?: string;
    hardwareConcurrency?: number;
    deviceMemoryGb?: number;
    connectionType?: string;
    referrer?: string;
    pageUrl?: string;
};

export type ServerRequestAnalytics = {
    ip: string;
    location?: string;
    vercelTimezone?: string;
    userAgent?: string;
    browser?: string;
    os?: string;
    deviceType?: string;
    acceptLanguage?: string;
    refererHeader?: string;
};

export type ContactMetadata = {
    senderName?: string;
    senderEmail: string;
    receivedAtIso: string;
    client?: ClientSystemAnalytics;
    server?: ServerRequestAnalytics;
};

type NavigatorWithExtras = Navigator & {
    deviceMemory?: number;
    connection?: { effectiveType?: string };
    userAgentData?: { platform?: string };
};

/** Collect non-sensitive browser and system analytics on the client. */
export function collectClientAnalytics(): ClientSystemAnalytics {
    if (typeof window === "undefined" || typeof navigator === "undefined") {
        return {};
    }

    const nav = navigator as NavigatorWithExtras;
    let timezone: string | undefined;
    try {
        timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
    } catch {
        timezone = undefined;
    }

    const dpr = typeof window.devicePixelRatio === "number" ? window.devicePixelRatio : 1;
    const screen =
        window.screen?.width && window.screen?.height
            ? `${window.screen.width}x${window.screen.height}${dpr !== 1 ? ` (${dpr}x DPR)` : ""}`
            : undefined;

    const viewport =
        window.innerWidth && window.innerHeight
            ? `${window.innerWidth}x${window.innerHeight}`
            : undefined;

    let colorScheme: string | undefined;
    try {
        if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
            colorScheme = "dark";
        } else if (window.matchMedia?.("(prefers-color-scheme: light)").matches) {
            colorScheme = "light";
        }
    } catch {
        colorScheme = undefined;
    }

    return {
        timezone,
        localTime: new Date().toLocaleString(),
        language: nav.language || undefined,
        languages: Array.isArray(nav.languages) && nav.languages.length > 0
            ? nav.languages.slice(0, 5)
            : undefined,
        platform: nav.userAgentData?.platform || nav.platform || undefined,
        screen,
        viewport,
        colorScheme,
        hardwareConcurrency:
            typeof nav.hardwareConcurrency === "number" ? nav.hardwareConcurrency : undefined,
        deviceMemoryGb:
            typeof nav.deviceMemory === "number" ? nav.deviceMemory : undefined,
        connectionType: nav.connection?.effectiveType || undefined,
        referrer: typeof document !== "undefined" && document.referrer ? document.referrer : undefined,
        pageUrl: window.location?.href || undefined,
    };
}

function cleanString(value: unknown, maxLength = 200): string | undefined {
    if (typeof value !== "string") return undefined;
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    return trimmed.slice(0, maxLength);
}

function cleanPositiveNumber(value: unknown, max = 1024): number | undefined {
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0 || value > max) {
        return undefined;
    }
    return value;
}

/** Validate and bound untrusted client analytics received by the server action. */
export function sanitizeClientAnalytics(raw: unknown): ClientSystemAnalytics | undefined {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        return undefined;
    }

    const record = raw as Record<string, unknown>;
    const languages = Array.isArray(record.languages)
        ? record.languages
              .map((item) => cleanString(item, 32))
              .filter((item): item is string => Boolean(item))
              .slice(0, 5)
        : undefined;

    const sanitized: ClientSystemAnalytics = {
        timezone: cleanString(record.timezone, 100),
        localTime: cleanString(record.localTime, 100),
        language: cleanString(record.language, 32),
        languages: languages && languages.length > 0 ? languages : undefined,
        platform: cleanString(record.platform, 64),
        screen: cleanString(record.screen, 64),
        viewport: cleanString(record.viewport, 64),
        colorScheme: cleanString(record.colorScheme, 16),
        hardwareConcurrency: cleanPositiveNumber(record.hardwareConcurrency, 512),
        deviceMemoryGb: cleanPositiveNumber(record.deviceMemoryGb, 512),
        connectionType: cleanString(record.connectionType, 32),
        referrer: cleanString(record.referrer, 300),
        pageUrl: cleanString(record.pageUrl, 300),
    };

    const hasAnyValue = Object.values(sanitized).some((v) => v !== undefined);
    return hasAnyValue ? sanitized : undefined;
}

/** Parse a User-Agent string into human-readable browser, OS, and device type. */
export function parseUserAgent(ua: string): {
    browser: string;
    os: string;
    deviceType: string;
} {
    let browser = "Unknown";
    if (/Edg\//.test(ua)) browser = "Microsoft Edge";
    else if (/OPR\/|Opera/.test(ua)) browser = "Opera";
    else if (/Firefox\//.test(ua)) browser = "Firefox";
    else if (/Chrome\//.test(ua) && !/Chromium\//.test(ua)) browser = "Chrome";
    else if (/Safari\//.test(ua) && !/Chrome\//.test(ua)) browser = "Safari";
    else if (/curl\//i.test(ua)) browser = "curl";

    let os = "Unknown";
    if (/Windows NT/.test(ua)) os = "Windows";
    else if (/iPhone|iPad|iPod/.test(ua)) os = "iOS";
    else if (/Android/.test(ua)) os = "Android";
    else if (/Mac OS X/.test(ua)) os = "macOS";
    else if (/Linux/.test(ua)) os = "Linux";

    let deviceType = "Desktop";
    if (/iPad|Tablet/i.test(ua)) deviceType = "Tablet";
    else if (/Mobile|iPhone|Android.*Mobile/i.test(ua)) deviceType = "Mobile";
    else if (/bot|crawler|spider|curl|headless/i.test(ua)) deviceType = "Bot / CLI";

    return { browser, os, deviceType };
}

/** Extract IP, geolocation (when hosted behind Vercel/Cloudflare), and UA metadata from request headers. */
export function extractServerAnalytics(
    headers: Pick<Headers, "get">
): ServerRequestAnalytics {
    const ip = getClientIp(headers);
    const userAgent = cleanString(headers.get("user-agent"), 400);
    const parsedUa = userAgent ? parseUserAgent(userAgent) : undefined;

    const city = cleanString(headers.get("x-vercel-ip-city"), 100);
    const region = cleanString(headers.get("x-vercel-ip-country-region"), 100);
    const country =
        cleanString(headers.get("x-vercel-ip-country"), 64) ||
        cleanString(headers.get("cf-ipcountry"), 64);

    const decodedCity = city ? safeDecodeURIComponent(city) : undefined;
    const locationParts = [decodedCity, region, country].filter(Boolean);

    return {
        ip,
        location: locationParts.length > 0 ? locationParts.join(", ") : undefined,
        vercelTimezone: cleanString(headers.get("x-vercel-ip-timezone"), 100),
        userAgent,
        browser: parsedUa?.browser,
        os: parsedUa?.os,
        deviceType: parsedUa?.deviceType,
        acceptLanguage: cleanString(headers.get("accept-language"), 150),
        refererHeader: cleanString(headers.get("referer"), 300),
    };
}

function safeDecodeURIComponent(value: string): string {
    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
}
