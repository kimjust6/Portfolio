import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { personJsonLd, siteMetadata, structuredDataJsonLd } from "../seo.ts";
import { siteConfig } from "../site-config.ts";

describe("SEO and Open Graph metadata", () => {
    it("uses a concise description suitable for SERPs and social cards", () => {
        assert.ok(siteConfig.description.length >= 70);
        assert.ok(siteConfig.description.length <= 160);
    });

    it("configures title template, canonical URL, and rich snippet robots", () => {
        assert.deepEqual(siteMetadata.title, {
            default: siteConfig.title,
            template: `%s | ${siteConfig.author.name}`,
        });
        assert.equal(siteMetadata.alternates?.canonical, "/");
        assert.equal(
            siteMetadata.metadataBase?.toString(),
            `${siteConfig.url}/`
        );

        const robots = siteMetadata.robots as {
            index?: boolean;
            follow?: boolean;
            googleBot?: Record<string, unknown>;
        };
        assert.equal(robots.index, true);
        assert.equal(robots.follow, true);
        assert.equal(robots.googleBot?.["max-image-preview"], "large");
        assert.equal(robots.googleBot?.["max-snippet"], -1);
    });

    it("keeps Open Graph and Twitter metadata consistent", () => {
        const og = siteMetadata.openGraph as Record<string, unknown>;
        const twitter = siteMetadata.twitter as Record<string, unknown>;

        assert.equal(og.type, "website");
        assert.equal(og.title, siteConfig.title);
        assert.equal(og.description, siteConfig.description);
        assert.equal(og.siteName, siteConfig.name);
        assert.equal(og.url, "/");

        assert.equal(twitter.card, "summary_large_image");
        assert.equal(twitter.title, siteConfig.title);
        assert.equal(twitter.description, siteConfig.description);
    });

    it("builds valid Schema.org JSON-LD graph for Person, WebSite, and ProfilePage", () => {
        assert.equal(personJsonLd["@type"], "Person");
        assert.equal(personJsonLd.name, siteConfig.author.name);

        assert.equal(structuredDataJsonLd["@context"], "https://schema.org");
        const types = structuredDataJsonLd["@graph"].map(
            (node) => node["@type"]
        );
        assert.deepEqual(types, ["Person", "WebSite", "ProfilePage"]);
    });
});
