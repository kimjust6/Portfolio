import { socialLinks } from "./social-links.ts";

export const siteConfig = {
    url: "https://www.jkim.win",
    name: "Justin Kim's Portfolio",
    title: "Justin Kim | Full Stack Developer",
    description:
        "Full Stack Developer specializing in .NET, React, TypeScript, and Next.js. B.Tech in Software Development from Seneca College.",
    author: {
        name: "Justin Kim",
        jobTitle: "Full Stack Developer",
        url: "https://www.jkim.win",
    },
    socialLinks: [socialLinks.github, socialLinks.linkedin, socialLinks.blog],
    externalSitemaps: ["https://myblog.jkim.win/sitemap.xml"],
} as const;
