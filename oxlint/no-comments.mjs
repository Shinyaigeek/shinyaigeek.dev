import { widenToWholeLine } from "./widen-to-whole-line.mjs";

const TOOL_DIRECTIVES = [
	/^\s*oxlint-(?:disable|enable)\b/,
	/^\s*@ts-(?:expect-error|ignore|nocheck)\b/,
	/^\/\s*<reference\b/,
	/^\s*[#@]__(?:PURE|NO_SIDE_EFFECTS)__\s*$/,
	/^\s*webpack[A-Z]\w*:/,
	/^\s*@vitest-environment\b/,
];

const isToolDirective = (comment) =>
	TOOL_DIRECTIVES.some((directive) => directive.test(comment.value));

const noComments = {
	meta: {
		type: "suggestion",
		fixable: "code",
		schema: [],
		messages: {
			banned:
				"Comments are banned. Say it with a name, a type or a test; only tool directives may stay.",
		},
	},
	create(context) {
		const { sourceCode } = context;
		const commentOnlyJsxContainers = [];

		return {
			JSXExpressionContainer(node) {
				if (node.expression.type === "JSXEmptyExpression") {
					commentOnlyJsxContainers.push(node.range);
				}
			},
			"Program:exit"() {
				const text = sourceCode.getText();
				const reportedContainers = new Set();

				for (const comment of sourceCode.getAllComments()) {
					if (comment.type === "Shebang" || isToolDirective(comment)) continue;

					const container = commentOnlyJsxContainers.find(
						([start, end]) =>
							start <= comment.range[0] && comment.range[1] <= end,
					);
					if (container && reportedContainers.has(container)) continue;
					if (container) reportedContainers.add(container);

					context.report({
						loc: comment.loc,
						messageId: "banned",
						fix: (fixer) =>
							fixer.removeRange(
								widenToWholeLine(text, container ?? comment.range),
							),
					});
				}
			},
		};
	},
};

export default {
	meta: { name: "local" },
	rules: { "no-comments": noComments },
};
