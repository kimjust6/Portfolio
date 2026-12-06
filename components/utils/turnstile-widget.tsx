"use client";

import { useEffect, useRef } from "react";

type TurnstileApi = {
    render: (
        container: HTMLElement,
        options: {
            sitekey: string;
            theme?: "light" | "dark" | "auto";
            callback?: (token: string) => void;
            "expired-callback"?: () => void;
            "error-callback"?: () => void;
        }
    ) => string;
    reset: (widgetId?: string) => void;
    remove: (widgetId: string) => void;
};

declare global {
    interface Window {
        turnstile?: TurnstileApi;
    }
}

const TURNSTILE_SCRIPT_SRC =
    "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let turnstileScriptPromise: Promise<void> | null = null;

function loadTurnstileScript(): Promise<void> {
    if (typeof window === "undefined") {
        return Promise.resolve();
    }
    if (window.turnstile) {
        return Promise.resolve();
    }
    if (turnstileScriptPromise) {
        return turnstileScriptPromise;
    }

    turnstileScriptPromise = new Promise<void>((resolve, reject) => {
        const handleError = () => {
            turnstileScriptPromise = null;
            reject(new Error("Failed to load Cloudflare Turnstile."));
        };

        const existing = document.querySelector<HTMLScriptElement>(
            `script[src="${TURNSTILE_SCRIPT_SRC}"]`
        );
        if (existing) {
            if (window.turnstile || existing.dataset.loaded === "true") {
                resolve();
                return;
            }
            existing.addEventListener("load", () => resolve(), { once: true });
            existing.addEventListener("error", handleError, { once: true });
            return;
        }

        const script = document.createElement("script");
        script.src = TURNSTILE_SCRIPT_SRC;
        script.async = true;
        script.defer = true;
        script.onload = () => {
            script.dataset.loaded = "true";
            resolve();
        };
        script.onerror = handleError;
        document.head.appendChild(script);
    });

    return turnstileScriptPromise;
}

type TurnstileWidgetProps = {
    siteKey: string;
    resetKey?: number;
    onTokenChange: (token: string) => void;
    onError?: (message: string) => void;
};

export default function TurnstileWidget({
    siteKey,
    resetKey = 0,
    onTokenChange,
    onError,
}: TurnstileWidgetProps) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const widgetIdRef = useRef<string | null>(null);
    const onTokenChangeRef = useRef(onTokenChange);
    const onErrorRef = useRef(onError);

    useEffect(() => {
        onTokenChangeRef.current = onTokenChange;
        onErrorRef.current = onError;
    }, [onTokenChange, onError]);

    useEffect(() => {
        let cancelled = false;

        loadTurnstileScript()
            .then(() => {
                if (
                    cancelled ||
                    !containerRef.current ||
                    !window.turnstile ||
                    widgetIdRef.current !== null
                ) {
                    return;
                }

                const isDark =
                    document.documentElement.classList.contains("dark");
                widgetIdRef.current = window.turnstile.render(
                    containerRef.current,
                    {
                        sitekey: siteKey,
                        theme: isDark ? "dark" : "light",
                        callback: (token) => onTokenChangeRef.current(token),
                        "expired-callback": () => onTokenChangeRef.current(""),
                        "error-callback": () => {
                            onTokenChangeRef.current("");
                            onErrorRef.current?.(
                                "Verification challenge failed to load. Please refresh and try again."
                            );
                        },
                    }
                );
            })
            .catch(() => {
                if (!cancelled) {
                    onErrorRef.current?.(
                        "Could not load bot protection. Please check your connection and try again."
                    );
                }
            });

        return () => {
            cancelled = true;
            if (widgetIdRef.current !== null && window.turnstile) {
                window.turnstile.remove(widgetIdRef.current);
                widgetIdRef.current = null;
            }
        };
    }, [siteKey]);

    useEffect(() => {
        if (resetKey > 0 && widgetIdRef.current !== null && window.turnstile) {
            window.turnstile.reset(widgetIdRef.current);
        }
    }, [resetKey]);

    return <div ref={containerRef} className="min-h-[65px]" />;
}
