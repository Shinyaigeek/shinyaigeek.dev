export type JsonLd = {
	"@context": "https://schema.org";
} & Record<string, unknown>;

export const serializeJsonLd = (data: JsonLd) =>
	JSON.stringify(data).replace(/</g, "\\u003c");
