import { satteri } from "@astrojs/markdown-satteri";
import mdx from "@astrojs/mdx";
import { defineConfig } from "astro/config";

// Astro 7 is Rust all the way without flags: .astro files (compiler-rs),
// Markdown and MDX (Sätteri) and bundling (Rolldown). Images: see scripts/make_avif.mjs.
export default defineConfig({
	site: "https://fumes.junglestar.org",
	output: "static",
	// The live URLs all end with a slash.
	trailingSlash: "always",
	build: {
		format: "directory",
		inlineStylesheets: "always",
	},
	// Keeps the spaces between inline elements, the layout of the logo depends on them.
	compressHTML: true,
	scopedStyleStrategy: "where",
	prefetch: { prefetchAll: true, defaultStrategy: "hover" },
	integrations: [mdx()],
	markdown: {
		// Quotes and dashes stay as they are typed.
		processor: satteri({ features: { smartPunctuation: false } }),
	},
});
