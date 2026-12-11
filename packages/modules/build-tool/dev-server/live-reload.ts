export const LIVE_RELOAD_ENDPOINT = "/__dev__/live-reload";

export const liveReloadSnippet = (): string => `
<script>
(() => {
	let generation = null;
	const source = new EventSource(${JSON.stringify(LIVE_RELOAD_ENDPOINT)});
	source.addEventListener("generation", (event) => {
		const next = event.data;
		if (generation === null) {
			generation = next;
			return;
		}
		if (generation !== next) {
			location.reload();
		}
	});
})();
</script>
`;

export const injectLiveReload = (html: string): string => {
	const snippet = liveReloadSnippet();
	const closingBody = html.lastIndexOf("</body>");

	if (closingBody === -1) {
		return html + snippet;
	}

	return html.slice(0, closingBody) + snippet + html.slice(closingBody);
};
