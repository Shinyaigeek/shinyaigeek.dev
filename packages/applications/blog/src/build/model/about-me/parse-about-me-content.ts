import parse from "front-matter";
import { renderMdx } from "../../content/render-mdx";
import type { AboutMe } from "./about-me.entity";
import { extractAboutMeMetadata } from "./extract-about-me-metadata";

export const parseAboutMeContent = async (
	content: string,
): Promise<AboutMe> => {
	const parsed = parse(content);
	const metadata = extractAboutMeMetadata(parsed.attributes);
	const markdownContent = parsed.body;

	const body = await renderMdx(markdownContent);

	return {
		metadata,
		body,
		markdown: markdownContent,
	};
};
