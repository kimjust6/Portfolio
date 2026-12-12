import { socialLinks } from "./social-links.ts";

const authorName = "Justin Kim";
const role = "Full Stack Developer";
const siteUrl = "https://www.jkim.win";

export const siteConfig = {
    url: siteUrl,
    name: `${authorName}'s Portfolio`,
    shortName: authorName,
    title: `${authorName} | ${role}`,
    titleTemplate: `%s | ${authorName}`,
    description: `${role} specializing in .NET, React, TypeScript, and Next.js. B.Tech in Software Development from Seneca College.`,
    locale: "en_US",
    language: "en-US",
    category: "technology",
    theme: {
        light: "#ffffff",
        dark: "#030712",
    },
    ogImage: {
        path: "/opengraph-image.png",
        alt: `${authorName} - ${role} Portfolio`,
    },
    author: {
        name: authorName,
        jobTitle: role,
        url: siteUrl,
        alumniOf: "Seneca College",
        worksFor: "Dayforce",
        location: {
            locality: "Toronto",
            region: "ON",
            country: "CA",
        },
    },
    knowsAbout: [
        "Full Stack Web Development",
        ".NET",
        "React",
        "C#",
        "TypeScript",
        "Next.js",
        "Java",
        "PostgreSQL",
        "Microsoft SQL Server",
        "Docker",
        "Azure",
    ],
    extraKeywords: [
        "Portfolio",
        "Web Developer",
        "Software Developer",
        "Backend Developer",
        "Dayforce Canada",
        "Yaksa",
        "Verndale",
        "Verndale Canada",
        "Partech",
        "Par",
    ],
    socialLinks: [socialLinks.github, socialLinks.linkedin, socialLinks.blog],
    externalSitemaps: ["https://myblog.jkim.win/sitemap.xml"],
} as const;
