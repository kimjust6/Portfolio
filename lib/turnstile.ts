const TURNSTILE_VERIFY_URL =
    "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type TurnstileVerifyResult = {
    success: boolean;
    errorCodes?: string[];
};

type SiteverifyResponse = {
    success?: boolean;
    "error-codes"?: string[];
};

/**
 * Verify a Cloudflare Turnstile token server-side.
 * Fails closed if the token or secret key is missing, or if Cloudflare rejects/errors.
 */
export async function verifyTurnstileToken({
    token,
    remoteIp,
    secretKey = process.env.TURNSTILE_SECRET_KEY,
    fetchImpl = fetch,
}: {
    token: unknown;
    remoteIp?: string;
    secretKey?: string;
    fetchImpl?: typeof fetch;
}): Promise<TurnstileVerifyResult> {
    const trimmedSecret = secretKey?.trim();
    if (!trimmedSecret) {
        return { success: false, errorCodes: ["missing-input-secret"] };
    }

    if (typeof token !== "string" || !token.trim()) {
        return { success: false, errorCodes: ["missing-input-response"] };
    }

    const body = new URLSearchParams({
        secret: trimmedSecret,
        response: token.trim(),
    });
    if (remoteIp && remoteIp !== "unknown") {
        body.set("remoteip", remoteIp);
    }

    try {
        const res = await fetchImpl(TURNSTILE_VERIFY_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: body.toString(),
            cache: "no-store",
            signal: AbortSignal.timeout(5000),
        });

        if (!res.ok) {
            return { success: false, errorCodes: [`http-${res.status}`] };
        }

        const data = (await res.json()) as SiteverifyResponse;
        return {
            success: Boolean(data.success),
            errorCodes: Array.isArray(data["error-codes"])
                ? data["error-codes"]
                : undefined,
        };
    } catch {
        return { success: false, errorCodes: ["verification-request-failed"] };
    }
}
