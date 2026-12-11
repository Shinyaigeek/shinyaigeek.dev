import { evaluate } from "@mdx-js/mdx";
import { renderToStaticMarkup } from "react-dom/server";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import type { PluggableList } from "unified";
import { contentComponents } from "../../ui/content/components";

interface Plugins {
	remarkPlugins?: PluggableList;
	rehypePlugins?: PluggableList;
}

/**
 * Renders MDX source to the HTML a page embeds.
 *
 * Every piece of content goes through here -- articles, fleet slides, profile
 * entries -- so all of it can use the components in `contentComponents`, and
 * GFM is on everywhere. Pages ship no hydration, so a component in content is
 * rendered once, here, and reaches the reader as plain markup.
 */
export const renderMdx = async (
	source: string,
	{ remarkPlugins = [], rehypePlugins = [] }: Plugins = {},
): Promise<string> => {
	const { default: Content } = await evaluate(source, {
		...runtime,
		remarkPlugins: [remarkGfm, ...remarkPlugins],
		rehypePlugins,
		// Keep GFM's `align` attribute as the stylesheets already expect it.
		tableCellAlignToStyle: false,
	});

	return renderToStaticMarkup(<Content components={contentComponents} />);
};
