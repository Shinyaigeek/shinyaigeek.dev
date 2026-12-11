import { isErr, unwrapErr, unwrapOk } from "option-t/plain_result";
import type { GenerateHandler } from "ssg-router";
import { GetBlogPostUsecase } from "../../../../application/getBlogPost/getBlogPost.usecase";
import type { Context } from "../../../../context/context";
import { NodeFileIOInfrastructure } from "../../../../infrastructure/file-io/node-file-io";
import { NodeFilePathImplementation } from "../../../../infrastructure/file-path/node-file-path";
import type { BlogContent } from "../../../../model/blog/blog.entity";
import { BlogRepository } from "../../../../model/blog/blog.repository";
import type { Language } from "../../../../model/language/language.entity";
import { siteBaseUrl } from "../../../site-metadata";
import { sitePath } from "../../../site-path";
import { MARKDOWN_SUFFIX } from "../../getBlogChildren/getBlogChildren";
import { absoluteAssetUrls } from "../../../markdown/absolute-asset-urls";
import { markdownHeader } from "../../../markdown/document";

export const generateBlogPostMarkdown: GenerateHandler<Context> = async ({
	path,
	context,
}) => {
	const blogRepository = new BlogRepository(
		new NodeFileIOInfrastructure(),
		new NodeFilePathImplementation(),
	);
	const language = context.language;
	const articlePath = sitePath(path).slice(0, -MARKDOWN_SUFFIX.length);

	const blogPostResult = await new GetBlogPostUsecase(
		blogRepository,
	).getBlogPost(articlePath, language);

	if (isErr(blogPostResult)) {
		throw unwrapErr(blogPostResult);
	}

	return blogPostMarkdown(unwrapOk(blogPostResult), language);
};

export const blogPostMarkdown = (blogPost: BlogContent, language: Language) => {
	const { metadata } = blogPost;
	const baseUrl = siteBaseUrl(language);

	const header = markdownHeader({
		title: metadata.title,
		description: metadata.description,
		facts: [
			`Published: ${metadata.publishedAt}`,
			`Updated: ${metadata.updatedAt}`,
			...(metadata.tags.length > 0
				? [`Tags: ${metadata.tags.join(", ")}`]
				: []),
		],
		source: `${baseUrl}/post/${metadata.path}/`,
	});

	return header + absoluteAssetUrls(blogPost.markdown, baseUrl);
};
