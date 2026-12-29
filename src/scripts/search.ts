/** Article search on the Pagefind API, which is only downloaded when the field is used. */
interface PagefindData {
	url: string;
	excerpt: string;
	meta: { title?: string; image?: string };
}

interface PagefindResult {
	data: () => Promise<PagefindData>;
}

interface Pagefind {
	options: (options: { excerptLength: number }) => Promise<void>;
	init: () => Promise<void>;
	/** Gives null when another search has started in the meantime. */
	debouncedSearch: (
		term: string,
		options: object,
		wait: number,
	) => Promise<{ results: PagefindResult[] } | null>;
}

const PAGEFIND_URL = "/pagefind/pagefind.js";
const EXCERPT_WORDS = 22;
const RESULTS_STEP = 8;
const TYPING_PAUSE = 200;

let pagefind: Promise<Pagefind> | undefined;

function load_pagefind(): Promise<Pagefind> {
	pagefind ??= (async () => {
		const api: Pagefind = await import(/* @vite-ignore */ PAGEFIND_URL);
		await api.options({ excerptLength: EXCERPT_WORDS });
		await api.init();
		return api;
	})();
	// After a failure, such as a lost connection, the next search tries again.
	pagefind.catch(() => {
		pagefind = undefined;
	});
	return pagefind;
}

/** Keeps the text and the <mark> of an excerpt, and drops any other HTML. */
function excerpt_nodes(excerpt: string): Node[] {
	const { body } = new DOMParser().parseFromString(excerpt, "text/html");
	return [...body.childNodes].map((node) => {
		const text = node.textContent ?? "";
		if (node.nodeName !== "MARK") return document.createTextNode(text);
		const mark = document.createElement("mark");
		mark.textContent = text;
		return mark;
	});
}

/** Same markup as Thumb.astro. The title next to it says it all, so no alt text. */
function thumb_element(name: string): HTMLElement {
	const src = encodeURI(`/assets/i/tt/${name}`);
	const source = document.createElement("source");
	source.type = "image/avif";
	source.srcset = `${src}.avif`;
	const img = document.createElement("img");
	img.alt = "";
	img.loading = "lazy";
	const picture = document.createElement("picture");
	picture.append(source, img);
	img.src = `${src}.jpg`;
	const thumb = document.createElement("div");
	thumb.className = "thumb";
	thumb.append(picture);
	return thumb;
}

function result_element({ url, excerpt, meta }: PagefindData): HTMLLIElement {
	const title = document.createElement("span");
	title.className = "search_title";
	title.textContent = meta.title ?? url;
	const words = document.createElement("span");
	words.className = "search_excerpt";
	words.append(...excerpt_nodes(excerpt));
	const text = document.createElement("div");
	text.className = "search_text";
	text.append(title, words);

	const link = document.createElement("a");
	link.className = "search_link";
	link.href = url;
	if (meta.image) link.append(thumb_element(meta.image));
	link.append(text);

	const item = document.createElement("li");
	item.append(link);
	return item;
}

export function start_search(): void {
	const form = document.querySelector<HTMLFormElement>("#search_form");
	const field = document.querySelector<HTMLInputElement>("#search_field");
	const status = document.querySelector<HTMLElement>("#search_status");
	const list = document.querySelector<HTMLOListElement>("#search_results");
	const more = document.querySelector<HTMLButtonElement>("#search_more");
	if (!form || !field || !status || !list || !more) return;

	let found: PagefindResult[] = [];
	let shown = 0;
	/** Goes up with every search: an answer to an older one is thrown away. */
	let latest = 0;

	const show = (message: string, items: HTMLLIElement[] = []): void => {
		status.textContent = message;
		list.replaceChildren(...items);
		list.hidden = items.length === 0;
		more.hidden = shown >= found.length;
	};

	const next_items = async (): Promise<HTMLLIElement[]> => {
		const data = await Promise.all(
			found.slice(shown, shown + RESULTS_STEP).map((result) => result.data()),
		);
		return data.map(result_element);
	};

	const fail = (): void => {
		found = [];
		shown = 0;
		show(
			import.meta.env.DEV
				? "No search index yet: run “pnpm build” once."
				: "Search is not available right now. Please try again.",
		);
	};

	const search = async (wait: number): Promise<void> => {
		latest += 1;
		const current = latest;
		const term = field.value.trim();
		if (!term) {
			found = [];
			shown = 0;
			show("");
			return;
		}
		try {
			const api = await load_pagefind();
			if (current !== latest) return;
			const answer = await api.debouncedSearch(term, {}, wait);
			if (!answer || current !== latest) return;
			found = answer.results;
			shown = 0;
			const items = await next_items();
			if (current !== latest) return;
			shown = items.length;
			const count = found.length === 1 ? "1 article" : `${found.length} articles`;
			show(found.length ? `${count} for “${term}”` : `Nothing found for “${term}”`, items);
		} catch {
			if (current === latest) fail();
		}
	};

	const show_more = async (): Promise<void> => {
		const current = latest;
		more.disabled = true;
		try {
			const items = await next_items();
			if (current !== latest) return;
			shown += items.length;
			list.append(...items);
			more.hidden = shown >= found.length;
			// The button may be gone, and the keyboard goes on from the first new result.
			items[0]?.querySelector("a")?.focus();
		} catch {
			if (current === latest) fail();
		} finally {
			more.disabled = false;
		}
	};

	// Gets the files while the person starts to type. A failure shows on the first search.
	field.addEventListener("focus", () => void load_pagefind().catch(() => undefined));
	field.addEventListener("input", () => void search(TYPING_PAUSE));
	more.addEventListener("click", () => void show_more());
	form.addEventListener("submit", (event) => {
		event.preventDefault();
		void search(0);
	});
}
