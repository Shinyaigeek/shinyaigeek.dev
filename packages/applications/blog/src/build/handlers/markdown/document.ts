import { oneLine } from "../one-line";

export const markdownHeader = ({
	title,
	description,
	facts = [],
	source,
}: {
	title: string;
	description: string;
	facts?: string[];
	source: string;
}) =>
	[
		`# ${oneLine(title)}`,
		"",
		`> ${oneLine(description)}`,
		"",
		...facts.map((fact) => `- ${fact}`),
		`- Source: ${source}`,
		"",
		"",
	].join("\n");

export const markdownSection = (heading: string, lines: string[]) =>
	`${[`## ${heading}`, "", ...lines].join("\n")}\n`;

export const linkItem = (name: string, url: string, notes?: string) => {
	const summary = notes && summarise(notes);
	return summary
		? `- [${oneLine(name)}](${url}): ${summary}`
		: `- [${oneLine(name)}](${url})`;
};

const SUMMARY_LIMIT = 200;

const summarise = (notes: string) => {
	const collapsed = oneLine(notes);
	return collapsed.length > SUMMARY_LIMIT
		? `${collapsed.slice(0, SUMMARY_LIMIT).trimEnd()}…`
		: collapsed;
};
