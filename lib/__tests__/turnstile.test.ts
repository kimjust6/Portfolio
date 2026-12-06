import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { verifyTurnstileToken } from "../turnstile.ts";

describe("verifyTurnstileToken", () => {
    it("fails closed when secret key is missing", async () => {
        const result = await verifyTurnstileToken({
            token: "some-token",
            secretKey: "",
        });
        assert.equal(result.success, false);
        assert.deepEqual(result.errorCodes, ["missing-input-secret"]);
    });

    it("fails closed when token is missing or empty", async () => {
        const result = await verifyTurnstileToken({
            token: "   ",
            secretKey: "secret-key",
        });
        assert.equal(result.success, false);
        assert.deepEqual(result.errorCodes, ["missing-input-response"]);
    });

    it("returns success when Cloudflare siteverify approves", async () => {
        let capturedUrl = "";
        let capturedBody = "";

        const mockFetch = (async (
            url: string | URL | Request,
            init?: RequestInit
        ) => {
            capturedUrl = String(url);
            capturedBody = String(init?.body ?? "");
            return new Response(JSON.stringify({ success: true }), {
                status: 200,
                headers: { "Content-Type": "application/json" },
            });
        }) as typeof fetch;

        const result = await verifyTurnstileToken({
            token: "valid-token",
            remoteIp: "203.0.113.10",
            secretKey: "secret-key",
            fetchImpl: mockFetch,
        });

        assert.equal(result.success, true);
        assert.equal(
            capturedUrl,
            "https://challenges.cloudflare.com/turnstile/v0/siteverify"
        );
        const params = new URLSearchParams(capturedBody);
        assert.equal(params.get("secret"), "secret-key");
        assert.equal(params.get("response"), "valid-token");
        assert.equal(params.get("remoteip"), "203.0.113.10");
    });

    it("returns failure with error codes when Cloudflare rejects", async () => {
        const mockFetch = (async () =>
            new Response(
                JSON.stringify({
                    success: false,
                    "error-codes": ["invalid-input-response"],
                }),
                { status: 200 }
            )) as typeof fetch;

        const result = await verifyTurnstileToken({
            token: "bad-token",
            secretKey: "secret-key",
            fetchImpl: mockFetch,
        });

        assert.equal(result.success, false);
        assert.deepEqual(result.errorCodes, ["invalid-input-response"]);
    });

    it("fails closed when verification request throws", async () => {
        const mockFetch = (async () => {
            throw new Error("network down");
        }) as unknown as typeof fetch;

        const result = await verifyTurnstileToken({
            token: "valid-token",
            secretKey: "secret-key",
            fetchImpl: mockFetch,
        });

        assert.equal(result.success, false);
        assert.deepEqual(result.errorCodes, ["verification-request-failed"]);
    });
});
