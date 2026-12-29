import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const articles = defineCollection({
	loader: glob({
		pattern: "*.mdx",
		base: "./src/content/articles",
		generateId: ({ entry }) => entry.replace(/\.mdx$/, ""),
	}),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		date: z.coerce.date(),
		/** First part of the URL, and always one of the tags too. */
		category: z.string(),
		tags: z.array(z.string()),
		/** File in /assets/i/t (big) and /assets/i/tt (small). */
		thumb: z.string(),
		/** What the photo files of the article have in common, <Photo name="-02" /> adds the rest. */
		image: z.string().startsWith("/assets/p/").optional(),
		photographer: z.string().optional(),
		images_author: z.string().optional(),
		text_author: z.string().optional(),
		curator: z.string().optional(),
		license: z.string().optional(),
		/** Light paper background. */
		offwhite: z.boolean().default(false),
		/** Files in /assets/fap. */
		fineartprints: z.array(z.string()).optional(),
	}),
});

/** The folder says what they do: author, images_author or photographer. */
const people = defineCollection({
	loader: glob({ pattern: "*/*.md", base: "./src/content/people" }),
	schema: z.object({
		name: z.string(),
		description: z.string().optional(),
		twitter: z.string().optional(),
		instagram: z.string().optional(),
		fbPage: z.string().optional(),
		fbProfile: z.string().optional(),
		tumblr: z.string().optional(),
		soundcloud: z.string().optional(),
		github: z.string().optional(),
		web: z.url().optional(),
		email: z.email().optional(),
	}),
});

export const collections = { articles, people };
