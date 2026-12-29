/** The pages are static: without this, the year would be the one of the last deploy. */
const year = String(new Date().getFullYear());

for (const place of document.querySelectorAll(".current_year")) {
	if (place.textContent !== year) place.textContent = year;
}
