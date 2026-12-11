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

export const renderMdx = async (
	source: string,
	{ remarkPlugins = [], rehypePlugins = [] }: Plugins = {},
): Promise<string> => {
	const { default: Content } = await evaluate(source, {
		...runtime,
		remarkPlugins: [remarkGfm, ...remarkPlugins],
		rehypePlugins,
		tableCellAlignToStyle: false,
	});

	return renderToStaticMarkup(<Content components={contentComponents} />);
};
