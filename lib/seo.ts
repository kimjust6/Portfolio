import type { Metadata } from "next";
import { siteConfig } from "./site-config.ts";

export const siteMetadata: Metadata = {
    metadataBase: new URL(siteConfig.url),
    title: {
        default: siteConfig.title,
        template: `%s | ${siteConfig.author.name}`,
    },
    description: siteConfig.description,
    applicationName: siteConfig.name,
    authors: [{ url: siteConfig.author.url, name: siteConfig.author.name }],
    creator: siteConfig.author.name,
    publisher: siteConfig.author.name,
    generator: "Next.js",
    alternates: {
        canonical: "/",
    },
    keywords: [
        "Justin Kim",
        "Portfolio",
        "Web Developer",
        "Full Stack Developer",
        "Software Developer",
        ".NET",
        "React",
        "TypeScript",
        "Next.js",
        "Dayforce",
        "Dayforce Canada",
        "Backend Developer",
        "Seneca College",
        "Yaksa",
        "Verndale",
        "Verndale Canada",
        "Partech",
        "Par",
    ],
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
        locale: "en_US",
        url: "/",
    },
    twitter: {
        card: "summary_large_image",
        title: siteConfig.title,
        description: siteConfig.description,
    },
};

const personId = `${siteConfig.url}/#person`;
const websiteId = `${siteConfig.url}/#website`;

const personEntity = {
    "@type": "Person",
    "@id": personId,
    name: siteConfig.author.name,
    url: siteConfig.url,
    image: `${siteConfig.url}/opengraph-image.png`,
    jobTitle: siteConfig.author.jobTitle,
    description: siteConfig.description,
    alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Seneca College",
    },
    knowsAbout: [
        "Full Stack Web Development",
        ".NET",
        "React",
        "C#",
        "TypeScript",
        "Next.js",
        "PostgreSQL",
        "Microsoft SQL Server",
        "Docker",
        "Azure",
    ],
    sameAs: [...siteConfig.socialLinks],
};

export const personJsonLd = {
    "@context": "https://schema.org",
    ...personEntity,
};

export const structuredDataJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        personEntity,
        {
            "@type": "WebSite",
            "@id": websiteId,
            url: siteConfig.url,
            name: siteConfig.name,
            description: siteConfig.description,
            publisher: {
                "@id": personId,
            },
            inLanguage: "en-US",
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
            inLanguage: "en-US",
        },
    ],
};
