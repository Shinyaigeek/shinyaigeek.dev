import { type Result, createOk, isErr, unwrapOk } from "option-t/plain_result";
import { renderMdx } from "../../content/render-mdx";
import { extractOSSMetadata } from "./extract-oss-metadata";
import type { OSSProjectMetadata } from "./oss.entity";

interface ParseOSSContentResult {
	metadata: OSSProjectMetadata;
	body: string;
	/** The frontmatter-stripped source, for the profile's Markdown. */
	markdown: string;
}

export const parseOSSContent: (
	content: string,
) => Promise<Result<ParseOSSContentResult, Error>> = async (content) => {
	const extractMetadataResult = extractOSSMetadata(content);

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
