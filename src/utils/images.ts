import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { imageMetadata } from "astro/assets/utils";

export interface PublicImage {
	src: string;
	avif: string;
	width: number;
	height: number;
}

/** Widths made for every photo of an article. */
export const PHOTO_WIDTHS = [640, 880, 1024, 1920] as const;

const cache = new Map<string, Promise<PublicImage>>();

async function read_image(src: string): Promise<PublicImage> {
	const file = path.join(process.cwd(), "public", src);
	const avif = src.replace(/\.jpe?g$/i, ".avif");
	if (!existsSync(file)) throw new Error(`Image not found: public${src}`);
	if (!existsSync(path.join(process.cwd(), "public", avif))) {
		throw new Error(`No AVIF for public${src}, run "pnpm avif"`);
	}
	const { width, height } = await imageMetadata(readFileSync(file), src);
	return { src, avif, width, height };
}

/** Size and AVIF twin of a jpg in /public. The build stops when one is missing. */
export function get_image(src: string): Promise<PublicImage> {
	let image = cache.get(src);
	if (!image) {
		image = read_image(src);
		cache.set(src, image);
	}
	return image;
}

/** /assets/p/form/photo.jpg and "-02" make /assets/p/form/photo-02. */
export const photo_stem = (image: string, name = ""): string => image.replace(/\.jpg$/, "") + name;
