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
	/** The frontmatter-stripped source, for the Markdown the site also serves. */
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

/**
 * Gives every heading an id and records it for the table of contents.
 *
 * The two used to be separate steps: this walk set the ids, then the stringified
 * HTML was matched with a regular expression to read them back out. That handed
 * the table of contents each heading's inner *markup*, which the component
 * renders as text -- a heading like "About `--format` option" listed itself with
 * the <code> tags spelled out. Reading the text off the node we are already
 * standing on is both one pass and the content the component actually wants.
 */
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

/** The visible text of a node, with any inline markup dropped. */
const textContent = (node: Nodes): string => {
	let text = "";
	visit(node, "text", (textNode) => {
		text += textNode.value;
	});
	return text;
};
