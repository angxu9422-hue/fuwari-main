// Cache display counts across Swup visits. Analytics reporting stays independent.
const counts = new Map<string, { expires: number; value: Promise<number> }>();

function pageviews(url: string) {
	const cached = counts.get(url);
	if (cached && cached.expires > Date.now()) return cached.value;

	const value = fetch(url).then(async (response) => {
		if (!response.ok) throw new Error("Stats unavailable");
		const { pageviews } = await response.json();
		if (typeof pageviews !== "number") throw new Error("Invalid count");
		return pageviews;
	});
	counts.set(url, { expires: Date.now() + 60_000, value });
	return value;
}

async function display(element: Element, url: string) {
	try {
		element.textContent = String(await pageviews(url));
	} catch {
		counts.delete(url);
		// Leave the placeholder intact when the stats endpoint is unavailable.
	}
}

function refresh() {
	const total = document.getElementById("total-visit");
	if (total) display(total, "/api/stats/");
	for (const el of document.querySelectorAll('[id^="page-views-"]')) {
		const slug = el.id.slice("page-views-".length);
		if (slug) display(el, "/api/stats/?path=/posts/" + encodeURIComponent(slug) + "/");
	}
}

refresh();
document.addEventListener("swup:content:replace", refresh);
