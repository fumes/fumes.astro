/** Opens links that leave the site in a new tab, and marks them for the style system. */
for (const link of document.links) {
	if (link.hostname === window.location.hostname) continue;
	link.target = "_blank";
	link.classList.add("external_link");
	link.relList.add("noopener");
}
