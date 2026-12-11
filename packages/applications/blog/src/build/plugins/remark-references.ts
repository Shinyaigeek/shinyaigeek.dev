import type {
	FootnoteDefinition,
	FootnoteReference,
	Link,
	Paragraph,
	RootContent,
} from "mdast";
import type { Plugin } from "unified";
import { visit } from "unist-util-visit";

export const remarkReferences: Plugin = () => {
	return (tree) => {
		visit(tree, "footnoteReference", (node: FootnoteReference) => {
			if (node.identifier.startsWith("ref")) {
				(node as FootnoteReference & { data?: Record<string, unknown> }).data =
					{
						...node.data,
						hProperties: {
							className: ["reference-link"],
							"data-reference-id": node.identifier,
						},
					};
			}
		});

		visit(tree, "footnoteDefinition", (node: FootnoteDefinition) => {
			if (node.identifier.startsWith("ref")) {
				const metadata = parseReferenceMetadata(node);

				(node as FootnoteDefinition & { data?: Record<string, unknown> }).data =
					{
						...node.data,
						hProperties: {
							className: ["reference-definition"],
							"data-reference-id": node.identifier,
							"data-reference-title": metadata.title,
							"data-reference-url": metadata.url,
							"data-reference-access-date": metadata.accessDate,
						},
					};
			}
		});
	};
};

interface ReferenceMetadata {
	title: string;
	url?: string;
	accessDate?: string;
}

function parseReferenceMetadata(node: FootnoteDefinition): ReferenceMetadata {
	let title = "";
	let url: string | undefined;
	let accessDate: string | undefined;

	const extractTextFromNodes = (nodes: RootContent[]): string => {
		return nodes
			.map((child) => {
				if (child.type === "text") {
					return child.value;
				}
				if (child.type === "link") {
					url = child.url;
					return extractTextFromNodes(child.children);
				}
				if ("children" in child) {
					return extractTextFromNodes(child.children);
				}
				return "";
			})
			.join("");
	};

	const paragraphNode = node.children.find(
		(child): child is Paragraph => child.type === "paragraph",
	);
	if (paragraphNode) {
		const fullText = extractTextFromNodes(paragraphNode.children);
		const lines = fullText
			.split("\n")
			.map((line) => line.trim())
			.filter((line) => line);

		for (const line of lines) {
			if (!title && line && !line.startsWith("http")) {
				title = line;
			} else if (
				line.includes("アクセス日") ||
				line.toLowerCase().includes("accessed")
			) {
				const match = line.match(/[:：]\s*(.+)/);
				if (match) {
					accessDate = match[1].trim();
				}
			}
		}

		visit(paragraphNode, "link", (linkNode: Link) => {
			if (!url) {
				url = linkNode.url;
			}
		});
	}

	return { title, url, accessDate };
}
