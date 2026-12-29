/** Adds a link to the page and the license when someone copies a piece of text. */
const MIN_LENGTH = 30;

document.addEventListener("copy", (event) => {
	const selection = window.getSelection();
	if (!event.clipboardData || !selection || selection.rangeCount === 0) return;

	const text = selection.toString();
	if (text.length < MIN_LENGTH) return;

	const { href } = document.location;
	const year = new Date().getFullYear();
	const license =
		"Licensed under a Creative Commons Attribution 4.0 International License.\n☯ Photos articles have own license policy, please check.";

	const box = document.createElement("div");
	box.append(selection.getRangeAt(0).cloneContents());
	const credit = document.createElement("p");
	const link = document.createElement("a");
	link.href = href;
	link.textContent = href;
	credit.append("☺ YO! this is an extract from Fumes: ", link);
	const rights = document.createElement("p");
	rights.textContent = `☯ ${year} © Fumes project. ${license}`;
	box.append(credit, rights);

	event.clipboardData.setData("text/html", box.innerHTML);
	event.clipboardData.setData(
		"text/plain",
		`${text}\n\n☺ YO! this is an extract from Fumes: ${href}\n☯ ${year} © Fumes project. ${license}`,
	);
	event.preventDefault();
});
