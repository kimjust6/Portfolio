import type { Metadata, MetadataRoute, Viewport } from "next";
import { projectsData } from "./data/projects.ts";
import { siteConfig } from "./site-config.ts";

function buildKeywords(): string[] {
    const projectTech = projectsData.flatMap((project) => project.tech);
    return Array.from(
        new Set([
            siteConfig.author.name,
            siteConfig.author.jobTitle,
            siteConfig.author.worksFor,
            siteConfig.author.alumniOf,
            ...siteConfig.knowsAbout,
            ...siteConfig.extraKeywords,
            ...projectTech,
        ])
    );
}

export function buildSiteMetadata(): Metadata {
    return {
        metadataBase: new URL(siteConfig.url),
        title: {
            default: siteConfig.title,
            template: siteConfig.titleTemplate,
        },
        description: siteConfig.description,
        applicationName: siteConfig.name,
        authors: [
            { url: siteConfig.author.url, name: siteConfig.author.name },
        ],
        creator: siteConfig.author.name,
        publisher: siteConfig.author.name,
        category: siteConfig.category,
        formatDetection: {
            email: false,
            address: false,
            telephone: false,
        },
        ...(process.env.GOOGLE_SITE_VERIFICATION
            ? {
                  verification: {
                      google: process.env.GOOGLE_SITE_VERIFICATION,
                  },
              }
            : {}),
        generator: "Next.js",
        alternates: {
            canonical: "/",
        },
        keywords: buildKeywords(),
        robots: {
            index: true,
            follow: true,
            googleBot: {
                index: true,
                follow: true,
                "max-video-preview": -1,
                "max-image-preview": "large",
                "max-snippet": -1,
            },
        },
        openGraph: {
            type: "website",
            title: siteConfig.title,
            description: siteConfig.description,
            siteName: siteConfig.name,
            locale: siteConfig.locale,
            url: "/",
        },
        twitter: {
            card: "summary_large_image",
            title: siteConfig.title,
            description: siteConfig.description,
        },
    };
}

export function buildViewport(): Viewport {
    return {
        themeColor: [
            {
                media: "(prefers-color-scheme: light)",
                color: siteConfig.theme.light,
            },
            {
                media: "(prefers-color-scheme: dark)",
                color: siteConfig.theme.dark,
            },
        ],
        colorScheme: "dark light",
    };
}

export function buildManifest(): MetadataRoute.Manifest {
    return {
        name: siteConfig.name,
        short_name: siteConfig.shortName,
        description: siteConfig.description,
        start_url: "/",
        display: "standalone",
        background_color: siteConfig.theme.dark,
        theme_color: siteConfig.theme.dark,
        icons: [
            {
                src: "/favicon.ico",
                sizes: "any",
                type: "image/x-icon",
            },
        ],
    };
}

const personId = `${siteConfig.url}/#person`;
const websiteId = `${siteConfig.url}/#website`;

function buildPersonEntity() {
    return {
        "@type": "Person",
        "@id": personId,
        name: siteConfig.author.name,
        url: siteConfig.url,
        image: `${siteConfig.url}${siteConfig.ogImage.path}`,
        jobTitle: siteConfig.author.jobTitle,
        description: siteConfig.description,
        alumniOf: {
            "@type": "CollegeOrUniversity",
            name: siteConfig.author.alumniOf,
        },
        worksFor: {
            "@type": "Organization",
            name: siteConfig.author.worksFor,
        },
        homeLocation: {
            "@type": "Place",
            address: {
                "@type": "PostalAddress",
                addressLocality: siteConfig.author.location.locality,
                addressRegion: siteConfig.author.location.region,
                addressCountry: siteConfig.author.location.country,
            },
        },
        knowsAbout: [...siteConfig.knowsAbout],
        sameAs: [...siteConfig.socialLinks],
    };
}

export function buildStructuredDataJsonLd() {
    return {
        "@context": "https://schema.org",
        "@graph": [
            buildPersonEntity(),
            {
                "@type": "WebSite",
                "@id": websiteId,
                url: siteConfig.url,
                name: siteConfig.name,
                description: siteConfig.description,
                publisher: {
                    "@id": personId,
                },
                inLanguage: siteConfig.language,
            },
            {
                "@type": "ProfilePage",
                "@id": `${siteConfig.url}/#profilepage`,
                url: siteConfig.url,
                name: siteConfig.title,
                description: siteConfig.description,
                mainEntity: {
                    "@id": personId,
                },
                isPartOf: {
                    "@id": websiteId,
                },
                inLanguage: siteConfig.language,
            },
            {
                "@type": "ItemList",
                "@id": `${siteConfig.url}/#projects`,
                name: "Featured Projects",
                itemListElement: projectsData.map((project, index) => ({
                    "@type": "ListItem",
                    position: index + 1,
                    item: {
                        "@type": "SoftwareSourceCode",
                        name: project.title.trim(),
                        description: project.description
                            .replace(/\s+/g, " ")
                            .trim(),
                        url:
                            "liveDemoURL" in project
                                ? project.liveDemoURL
                                : project.codeURL,
                        codeRepository: project.codeURL,
                        programmingLanguage: [...project.tech],
                        author: {
                            "@id": personId,
                        },
                    },
                })),
            },
        ],
    };
}

export const siteMetadata: Metadata = buildSiteMetadata();

export const personJsonLd = {
    "@context": "https://schema.org",
    ...buildPersonEntity(),
};

export const structuredDataJsonLd = buildStructuredDataJsonLd();
