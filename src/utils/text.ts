import slugify from "slugify";

/** Same slugs as the 11ty site, so that no URL changes. */
export const slug = (text: string): string => slugify(text, { lower: true, replacement: "-" });

export const capitalize = (text: string): string =>
	text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();

export const title_case = (text: string): string => text.split(" ").map(capitalize).join(" ");

/** Cuts at the last space before `length`. */
export function truncate(text: string, length: number): string {
	if (text.length <= length) return text;
	const space = text.lastIndexOf(" ", length);
	return `${text.slice(0, space === -1 ? length : space)}...`;
}

const WORDS_PER_MINUTE = 300;

/** Minutes to read an MDX body, counting what ends up as text on the page. */
export function reading_time(body = ""): string {
	const text = body
		.replace(/<Photo[^>]*caption="([^"]*)"[^>]*\/>/g, "$1")
		.replace(/<[^>]+>/g, "")
		.replace(/\]\([^)]*\)/g, "")
		.replace(/^\s*(#{1,6}|>|-|---)\s/gm, "");
	const words = text.match(/\S+/g)?.length ?? 0;
	return `${Math.ceil(words / WORDS_PER_MINUTE)} min`;
}

const date_format = new Intl.DateTimeFormat("en-US", {
	year: "numeric",
	month: "short",
	day: "numeric",
	timeZone: "UTC",
});

export const readable_date = (date: Date): string => date_format.format(date);
