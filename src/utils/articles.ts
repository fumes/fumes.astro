import type { CollectionEntry } from "astro:content";
import { getCollection } from "astro:content";
import { reading_time, slug } from "@utils/text";

export type Article = CollectionEntry<"articles"> & { url: string; reading_time: string };

/** On every article to say what it is, not a subject. */
const HIDDEN_TAG = "article";

const by_newest = (a: Article, b: Article): number =>
	b.data.date.getTime() - a.data.date.getTime() || (a.id < b.id ? 1 : -1);

let cache: Promise<Article[]> | undefined;

async function load_articles(): Promise<Article[]> {
	const entries = await getCollection("articles");
	return entries
		.map((entry) => ({
			...entry,
			url: `/${entry.data.category}/${slug(entry.data.title)}/`,
			reading_time: reading_time(entry.body),
		}))
		.sort(by_newest);
}

/** Every article, newest first. */
export function get_articles(): Promise<Article[]> {
	if (import.meta.env.DEV) return load_articles();
	cache ??= load_articles();
	return cache;
}

export const subjects = (article: Article): string[] =>
	article.data.tags.filter((tag) => tag !== HIDDEN_TAG);

/** Tags in alphabetical order, capitals first, with their articles. */
export async function get_tags(): Promise<[tag: string, articles: Article[]][]> {
	const tags = new Map<string, Article[]>();
	for (const article of await get_articles()) {
		for (const tag of new Set(subjects(article))) {
			const tagged = tags.get(tag);
			if (tagged) tagged.push(article);
			else tags.set(tag, [article]);
		}
	}
	return [...tags].sort(([a], [b]) => (a < b ? -1 : 1));
}
