import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
    buildManifest,
    buildSiteMetadata,
    buildStructuredDataJsonLd,
    buildViewport,
    personJsonLd,
} from "../seo.ts";
import { siteConfig } from "../site-config.ts";

describe("SEO and Open Graph metadata", () => {
    it("uses a concise description suitable for SERPs and social cards", () => {
        assert.ok(siteConfig.description.length >= 70);
        assert.ok(siteConfig.description.length <= 160);
    });

    it("configures title template, canonical URL, and rich snippet robots", () => {
        const siteMetadata = buildSiteMetadata();
        assert.deepEqual(siteMetadata.title, {
            default: siteConfig.title,
            template: siteConfig.titleTemplate,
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
        const siteMetadata = buildSiteMetadata();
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

    it("builds valid Schema.org JSON-LD graph for Person, WebSite, ProfilePage, and Projects", () => {
        const structuredDataJsonLd = buildStructuredDataJsonLd();
        assert.equal(personJsonLd["@type"], "Person");
        assert.equal(personJsonLd.name, siteConfig.author.name);
        assert.equal(personJsonLd.worksFor.name, siteConfig.author.worksFor);
        assert.equal(
            personJsonLd.homeLocation.address.addressLocality,
            siteConfig.author.location.locality
        );

        assert.equal(structuredDataJsonLd["@context"], "https://schema.org");
        const types = structuredDataJsonLd["@graph"].map(
            (node) => node["@type"]
        );
        assert.deepEqual(types, ["Person", "WebSite", "ProfilePage", "ItemList"]);
    });

    it("builds viewport and manifest from siteConfig", () => {
        const viewport = buildViewport();
        const manifest = buildManifest();

        assert.deepEqual(viewport.themeColor, [
            { media: "(prefers-color-scheme: light)", color: siteConfig.theme.light },
            { media: "(prefers-color-scheme: dark)", color: siteConfig.theme.dark },
        ]);
        assert.equal(manifest.name, siteConfig.name);
        assert.equal(manifest.short_name, siteConfig.shortName);
        assert.equal(manifest.theme_color, siteConfig.theme.dark);
    });
});
