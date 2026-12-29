import { getCollection } from "astro:content";
import { slug } from "@utils/text";

export type Role = "photographer" | "images_author" | "text_author";

/** Where to look for someone's page, best place first: photographers write too. */
const FOLDERS: Record<Role, string[]> = {
	photographer: ["photographer"],
	images_author: ["images_author"],
	text_author: ["author", "photographer"],
};

/** Path of a person's page. Stops the build when they have none, rather than link to a 404. */
export async function person_path(name: string, role: Role): Promise<string> {
	const people = await getCollection("people");
	const file = slug(name);
	const folder = FOLDERS[role].find((place) => people.some(({ id }) => id === `${place}/${file}`));
	if (!folder) throw new Error(`No page for ${role} "${name}": add them to src/content/people`);
	/** Writers and illustrators share /author/. */
	return `/${folder === "images_author" ? "author" : folder}/${file}/`;
}
