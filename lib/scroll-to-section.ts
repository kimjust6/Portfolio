/**
 * Smoothly scrolls to a section hash while accounting for the fixed navbar height
 * and updating the URL hash even when re-selecting the current hash.
 */
export function scrollToSection(
    hash: string,
    navbarElement?: HTMLElement | null
) {
    if (typeof window === "undefined") return;

    if (window.location.hash !== hash) {
        window.history.pushState(null, "", hash);
    }

    if (hash === "#home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
    }

    const target = document.getElementById(hash.replace(/^#/, ""));
    if (!target) return;

    const nav =
        navbarElement ??
        document.querySelector<HTMLElement>("[data-navbar-pill]");
    const navBottom = nav ? nav.getBoundingClientRect().bottom : 92;
    const offset = navBottom + 20;
    const targetTop = target.getBoundingClientRect().top + window.scrollY - offset;

    window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: "smooth",
    });
}
