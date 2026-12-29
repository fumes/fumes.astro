import { getCollection } from "astro:content";
import { site } from "@data/site";
import { get_articles, get_tags } from "@utils/articles";
import type { APIRoute } from "astro";

const escape_xml = (text: string): string =>
	text.replaceAll("&", "&amp;").replaceAll("'", "&apos;").replaceAll("<", "&lt;");

export const GET: APIRoute = async () => {
	const articles = await get_articles();
	const people = await getCollection("people");

	const pages: { path: string; date?: Date }[] = [
		{ path: "/", date: articles[0].data.date },
		...articles.map(({ url, data }) => ({ path: url, date: data.date })),
		...people.map(({ id }) => ({ path: `/${id.replace("images_author", "author")}/` })),
		...(await get_tags()).map(([tag, [latest]]) => ({ path: `/${tag}/`, date: latest.data.date })),
	];

	const urls = pages.map(({ path, date }) => {
		const lastmod = date ? `<lastmod>${date.toISOString()}</lastmod>` : "";
		return `<url><loc>${escape_xml(new URL(path, site.url).href)}</loc>${lastmod}</url>`;
	});

	return new Response(
		`<?xml version="1.0" encoding="utf-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
		{ headers: { "Content-Type": "application/xml" } },
	);
};
