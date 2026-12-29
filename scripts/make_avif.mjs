/**
 * Encodes an .avif next to every .jpg that the site serves through <picture>.
 * Uses the Rust encoder of @napi-rs/image. Files that are already done are skipped.
 *
 *   pnpm avif            encode what is new or changed
 *   pnpm avif --force    encode everything again
 */
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Transformer } from "@napi-rs/image";

const ROOT = path.resolve(import.meta.dirname, "../public/assets");
const FOLDERS = ["p", "i/t", "i/tt", "fap"];
const OPTIONS = { quality: 50, speed: 6 };
const force = process.argv.includes("--force");

const mtime = async (file) => (await fs.stat(file).catch(() => null))?.mtimeMs ?? 0;

/** Article photos are only served in their sized variants, the bare file is for social cards. */
const is_served = (folder, file) =>
	/\.jpe?g$/i.test(file) && (folder !== "p" || /-(640|880|1024|1920)\.jpe?g$/i.test(file));

const queue = [];
for (const folder of FOLDERS) {
	const files = await fs.readdir(path.join(ROOT, folder), { recursive: true });
	for (const file of files) {
		if (!is_served(folder, file)) continue;
		const source = path.join(ROOT, folder, file);
		const target = source.replace(/\.jpe?g$/i, ".avif");
		if (force || (await mtime(target)) < (await mtime(source))) queue.push([source, target]);
	}
}

const total = queue.length;
const failed = [];
let bytes_in = 0;
let bytes_out = 0;

async function worker() {
	for (let job = queue.shift(); job; job = queue.shift()) {
		const [source, target] = job;
		try {
			const input = await fs.readFile(source);
			const output = await new Transformer(input).avif(OPTIONS);
			await fs.writeFile(target, output);
			bytes_in += input.length;
			bytes_out += output.length;
		} catch (error) {
			failed.push(`${source}: ${error.message}`);
		}
	}
}

// The encoder is threaded too, so a few files at a time keep every core busy.
const workers = Math.max(1, Math.floor(os.availableParallelism() / 3));
await Promise.all(Array.from({ length: workers }, worker));

const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;
console.info(
	`${total - failed.length} of ${total} encoded, ${mb(bytes_in)} jpg, ${mb(bytes_out)} avif`,
);
if (failed.length) {
	console.error(failed.join("\n"));
	process.exitCode = 1;
}
