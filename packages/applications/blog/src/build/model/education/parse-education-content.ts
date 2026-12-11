import { type Result, createOk, isErr, unwrapOk } from "option-t/plain_result";
import { renderMdx } from "../../content/render-mdx";
import type { EducationMetadata } from "./education.entity";
import { extractEducationMetadata } from "./extract-education-metadata";

interface ParseEducationContentResult {
	metadata: EducationMetadata;
	body: string;
	/** The frontmatter-stripped source, for the profile's Markdown. */
	markdown: string;
}

export const parseEducationContent: (
	content: string,
) => Promise<Result<ParseEducationContentResult, Error>> = async (content) => {
	const extractMetadataResult = extractEducationMetadata(content);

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
