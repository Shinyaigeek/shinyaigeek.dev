import { type Result, createOk, isErr, unwrapOk } from "option-t/plain_result";
import { renderMdx } from "../../content/render-mdx";
import { extractWorkExperienceMetadata } from "./extract-work-experience-metadata";
import type { WorkExperienceMetadata } from "./work-experience.entity";

interface ParseWorkExperienceContentResult {
	metadata: WorkExperienceMetadata;
	body: string;
	/** The frontmatter-stripped source, for the profile's Markdown. */
	markdown: string;
}

export const parseWorkExperienceContent: (
	content: string,
) => Promise<Result<ParseWorkExperienceContentResult, Error>> = async (
	content,
) => {
	const extractMetadataResult = extractWorkExperienceMetadata(content);

	if (isErr(extractMetadataResult)) {
		return extractMetadataResult;
	}

	const { content: markdownContent, metadata } = unwrapOk(
		extractMetadataResult,
	);

	const body = await renderMdx(markdownContent);

	return createOk({
		metadata,
		body,
		markdown: markdownContent,
	});
};
