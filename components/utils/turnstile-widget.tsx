"use client";

import { useTheme } from "@/app/context/theme-context";
import { useCallback, useEffect, useRef } from "react";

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
    const { theme } = useTheme();
    const containerRef = useRef<HTMLDivElement | null>(null);
    const widgetIdRef = useRef<string | null>(null);
    const hasTokenRef = useRef(false);
    const renderedThemeRef = useRef(theme);
    const themeRef = useRef(theme);
    const onTokenChangeRef = useRef(onTokenChange);
    const onErrorRef = useRef(onError);

    useEffect(() => {
        themeRef.current = theme;
        onTokenChangeRef.current = onTokenChange;
        onErrorRef.current = onError;
    }, [theme, onTokenChange, onError]);

    const renderWidget = useCallback(
        (widgetTheme: "light" | "dark") => {
            if (!containerRef.current || !window.turnstile) {
                return;
            }
            renderedThemeRef.current = widgetTheme;
            widgetIdRef.current = window.turnstile.render(
                containerRef.current,
                {
                    sitekey: siteKey,
                    theme: widgetTheme,
                    callback: (token) => {
                        hasTokenRef.current = true;
                        onTokenChangeRef.current(token);
                    },
                    "expired-callback": () => {
                        hasTokenRef.current = false;
                        onTokenChangeRef.current("");
                    },
                    "error-callback": () => {
                        hasTokenRef.current = false;
                        onTokenChangeRef.current("");
                        onErrorRef.current?.(
                            "Verification challenge failed to load. Please refresh and try again."
                        );
                    },
                }
            );
        },
        [siteKey]
    );

    useEffect(() => {
        let cancelled = false;
        let observer: IntersectionObserver | null = null;

        const initWidget = () => {
            loadTurnstileScript()
                .then(() => {
                    if (cancelled || widgetIdRef.current !== null) {
                        return;
                    }
                    renderWidget(themeRef.current);
                })
                .catch(() => {
                    if (!cancelled) {
                        onErrorRef.current?.(
                            "Could not load bot protection. Please check your connection and try again."
                        );
                    }
                });
        };

        const container = containerRef.current;
        if (
            container &&
            typeof IntersectionObserver !== "undefined" &&
            !window.turnstile
        ) {
            observer = new IntersectionObserver(
                (entries) => {
                    if (entries.some((entry) => entry.isIntersecting)) {
                        observer?.disconnect();
                        observer = null;
                        initWidget();
                    }
                },
                { rootMargin: "400px" }
            );
            observer.observe(container);
        } else {
            initWidget();
        }

        return () => {
            cancelled = true;
            observer?.disconnect();
            if (widgetIdRef.current !== null && window.turnstile) {
                window.turnstile.remove(widgetIdRef.current);
                widgetIdRef.current = null;
                hasTokenRef.current = false;
                onTokenChangeRef.current("");
            }
        };
    }, [renderWidget]);

    useEffect(() => {
        if (
            widgetIdRef.current === null ||
            !window.turnstile ||
            hasTokenRef.current ||
            renderedThemeRef.current === theme
        ) {
            return;
        }

        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
        renderWidget(theme);
    }, [theme, renderWidget]);

    useEffect(() => {
        if (resetKey > 0 && widgetIdRef.current !== null && window.turnstile) {
            hasTokenRef.current = false;
            if (renderedThemeRef.current !== themeRef.current) {
                window.turnstile.remove(widgetIdRef.current);
                widgetIdRef.current = null;
                renderWidget(themeRef.current);
            } else {
                window.turnstile.reset(widgetIdRef.current);
            }
        }
    }, [resetKey, renderWidget]);

    return <div ref={containerRef} className="min-h-[65px]" />;
}
