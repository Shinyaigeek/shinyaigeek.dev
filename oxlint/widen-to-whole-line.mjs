export const widenToWholeLine = (text, [start, end]) => {
	let lineStart = start;
	while (lineStart > 0 && " \t".includes(text[lineStart - 1])) lineStart--;
	let lineEnd = end;
	while (lineEnd < text.length && " \t".includes(text[lineEnd])) lineEnd++;

	const nothingAfter = lineEnd === text.length || "\r\n".includes(text[lineEnd]);
	if (!nothingAfter) return [start, end];

	const nothingBefore = lineStart === 0 || text[lineStart - 1] === "\n";
	if (!nothingBefore) return [lineStart, end];

	if (text[lineEnd] === "\r") lineEnd++;
	if (text[lineEnd] === "\n") lineEnd++;
	return [lineStart, lineEnd];
};
