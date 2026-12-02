import type { ThematicBreak } from "mdast";
import type { ThematicBreakNode } from "../ast";

export const mapThematicBreak: (
	node: ThematicBreak,
) => ThematicBreakNode = () => ({
	type: "thematic-break",
});
