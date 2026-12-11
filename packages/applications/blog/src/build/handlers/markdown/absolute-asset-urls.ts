export const absoluteAssetUrls = (markdown: string, baseUrl: string) =>
	markdown.replace(/\]\((?:\.\.\/)*\/?assets\//g, `](${baseUrl}/assets/`);
