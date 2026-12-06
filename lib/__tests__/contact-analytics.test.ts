import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
    extractServerAnalytics,
    parseUserAgent,
    sanitizeClientAnalytics,
} from "../contact-analytics.ts";
import { formatContactEmail } from "../mail.ts";

describe("parseUserAgent", () => {
    it("identifies desktop Chrome on macOS", () => {
        const ua =
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
        assert.deepEqual(parseUserAgent(ua), {
            browser: "Chrome",
            os: "macOS",
            deviceType: "Desktop",
        });
    });

    it("identifies mobile Safari on iOS", () => {
        const ua =
            "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
        assert.deepEqual(parseUserAgent(ua), {
            browser: "Safari",
            os: "iOS",
            deviceType: "Mobile",
        });
    });
});

describe("extractServerAnalytics", () => {
    it("extracts IP, geo headers, and parsed user-agent", () => {
        const headers = new Headers({
            "x-forwarded-for": "203.0.113.42, 10.0.0.1",
            "x-vercel-ip-city": "New%20York",
            "x-vercel-ip-country-region": "NY",
            "x-vercel-ip-country": "US",
            "x-vercel-ip-timezone": "America/New_York",
            "user-agent":
                "Mozilla/5.0 (X11; Linux x86_64; rv:127.0) Gecko/20100101 Firefox/127.0",
            "accept-language": "en-US,en;q=0.9",
        });

        const result = extractServerAnalytics(headers);
        assert.equal(result.ip, "203.0.113.42");
        assert.equal(result.location, "New York, NY, US");
        assert.equal(result.vercelTimezone, "America/New_York");
        assert.equal(result.browser, "Firefox");
        assert.equal(result.os, "Linux");
        assert.equal(result.deviceType, "Desktop");
        assert.equal(result.acceptLanguage, "en-US,en;q=0.9");
    });
});

describe("sanitizeClientAnalytics", () => {
    it("sanitizes valid fields and drops invalid ones", () => {
        const sanitized = sanitizeClientAnalytics({
            timezone: "America/Toronto",
            screen: "1920x1080",
            hardwareConcurrency: 8,
            deviceMemoryGb: -5,
            languages: ["en-US", 123, "fr-CA"],
        });

        assert.deepEqual(sanitized, {
            timezone: "America/Toronto",
            localTime: undefined,
            language: undefined,
            languages: ["en-US", "fr-CA"],
            platform: undefined,
            screen: "1920x1080",
            viewport: undefined,
            colorScheme: undefined,
            hardwareConcurrency: 8,
            deviceMemoryGb: undefined,
            connectionType: undefined,
            referrer: undefined,
            pageUrl: undefined,
        });
    });

    it("returns undefined for non-object input", () => {
        assert.equal(sanitizeClientAnalytics(null), undefined);
        assert.equal(sanitizeClientAnalytics(["bad"]), undefined);
    });
});

describe("formatContactEmail", () => {
    it("formats subject, text, and escaped html with sender and analytics", () => {
        const formatted = formatContactEmail({
            message: "Hello <script>alert(1)</script>\nLine 2",
            metadata: {
                senderName: "Alice\r\nBcc:evil@example.com",
                senderEmail: "alice@example.com",
                receivedAtIso: "2026-12-06T16:55:00.000Z",
                client: {
                    timezone: "America/New_York",
                    screen: "1440x900",
                    colorScheme: "dark",
                },
                server: {
                    ip: "198.51.100.7",
                    browser: "Chrome",
                    os: "macOS",
                    deviceType: "Desktop",
                },
            },
        });

        assert.equal(formatted.subject, "Message from Portfolio");
        assert.match(formatted.text, /Name: Alice Bcc:evil@example\.com/);
        assert.match(formatted.text, /IP Address: 198\.51\.100\.7/);
        assert.match(formatted.text, /Screen: 1440x900/);
        assert.ok(!formatted.html.includes("<script>"));
        assert.ok(formatted.html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
    });
});
