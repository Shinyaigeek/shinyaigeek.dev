import type { MDXComponents } from "mdx/types";

/**
 * What MDX content can render besides plain Markdown.
 *
 * A lowercase key replaces the element Markdown produces; a capitalised one is
 * a component content calls by name, as `<Name />`. Anything added here has to
 * stay reachable from `src/client/main.tsx` the way every page component is,
 * or its stylesheet never reaches the extracted CSS.
 */
export const contentComponents: MDXComponents = {
	// Lazy by default: an article's images are mostly below the fold, and React
	// preloads every image that is not, all of them at once for a long post.
	img: (props) => <img loading="lazy" {...props} />,
	// A wide table scrolls inside its own box instead of widening the page.
	table: (props) => (
		<div className="table-container">
			<table {...props} />
		</div>
	),
};
