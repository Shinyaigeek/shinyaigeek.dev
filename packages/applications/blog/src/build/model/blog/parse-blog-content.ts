import type { Nodes, Root } from "hast";
import { selectAll } from "hast-util-select";
import { type Result, createOk, isErr, unwrapOk } from "option-t/plain_result";
import rehypeHighlight from "rehype-highlight";
import type { Plugin } from "unified";
import { visit } from "unist-util-visit";
import { renderMdx } from "../../content/render-mdx";
import { remarkReferences } from "../../plugins/remark-references";
import type { BlogMetadata } from "./blog.entity";
import { extractBlogMetadata } from "./extract-blog-metadata";

interface ParseBlogContentResult {
	metadata: BlogMetadata;
	body: string;
	markdown: string;
}

export const parseBlogContent: (
	blogContent: string,
) => Promise<Result<ParseBlogContentResult, Error>> = async (blogContent) => {
	const extractBlogMetadataResult = extractBlogMetadata(blogContent);

	if (isErr(extractBlogMetadataResult)) {
		return extractBlogMetadataResult;
	}

	const { content, metadata } = unwrapOk(extractBlogMetadataResult);

	const headings: Headings = [];

	const body = await renderMdx(content, {
		remarkPlugins: [remarkReferences],
		rehypePlugins: [rehypeHighlight, collectHeadings(headings)],
	});

	return createOk({
		metadata: {
			...metadata,
			headings,
		},
		body,
		markdown: content,
	});
};

type Headings = NonNullable<BlogMetadata["headings"]>;

const collectHeadings =
	(headings: Headings): Plugin<[], Root> =>
	() =>
	(tree) => {
		let count = 0;
		for (const node of selectAll("h1,h2,h3,h4,h5,h6", tree)) {
			const headingLevel = node.tagName.replace("h", "");
			const href = `${headingLevel}__${count}`;

			node.properties = {
				...node.properties,
				id: href,
			};
			headings.push({ href, content: textContent(node) });
			count++;
		}
	};

const textContent = (node: Nodes): string => {
	let text = "";
	visit(node, "text", (textNode) => {
		text += textNode.value;
	});
	return text;
};
