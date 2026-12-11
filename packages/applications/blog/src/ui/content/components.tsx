import type { MDXComponents } from "mdx/types";

export const contentComponents: MDXComponents = {
	img: (props) => <img loading="lazy" {...props} />,
	table: (props) => (
		<div className="table-container">
			<table {...props} />
		</div>
	),
};
