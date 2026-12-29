declare namespace App {
	interface Locals {
		/** The article being rendered, read by <Photo /> in its MDX. */
		article?: import("astro:content").CollectionEntry<"articles">;
	}
}
