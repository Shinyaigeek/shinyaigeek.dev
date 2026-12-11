import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { widenToWholeLine } from "./widen-to-whole-line.mjs";

const lineOf = (text, offset) => {
	const start = text.lastIndexOf("\n", offset - 1) + 1;
	const end = text.indexOf("\n", offset);
	return text.slice(start, end === -1 ? text.length : end);
};

const startsAWord = (text, offset) =>
	offset === 0 || /\s/.test(text[offset - 1]);

const LANGUAGES = [
	{
		name: "css",
		matches: /\.css$/,
		block: ["/*", "*/"],
		quotes: [`"`, `'`],
	},
	{
		name: "json",
		matches: /\.json$/,
		line: "//",
		block: ["/*", "*/"],
		quotes: [`"`],
	},
	{
		name: "yaml",
		matches: /\.ya?ml$/,
		line: "#",
		lineNeedsWordStart: true,
		quotes: [`"`, `'`],
		quoteNeedsTokenStart: true,
		literalBlock: yamlBlockScalarEnd,
		keeps: (comment, text, offset) =>
			/^#\s*v?\d+(?:\.\d+)*\s*$/.test(comment) &&
			/^\s*(?:-\s+)?uses:/.test(lineOf(text, offset)),
	},
	{
		name: "shell",
		matches: /\.sh$/,
		line: "#",
		lineNeedsWordStart: true,
		quotes: [`"`, `'`],
		literalBlock: shellHeredocEnd,
		keeps: (comment, _text, offset) =>
			(offset === 0 && comment.startsWith("#!")) ||
			/^#\s*shellcheck\s/.test(comment),
	},
];

function yamlBlockScalarEnd(text, offset) {
	if (text[offset] !== "|" && text[offset] !== ">") return undefined;
	const line = lineOf(text, offset);
	const header = /^(\s*(?:-\s+)*)(?:[^\s#][^#]*?:\s+)?[|>][+-]?\d?[+-]?\s*(?:#.*)?$/.exec(
		line,
	);
	if (!header) return undefined;
	const lineStart = text.lastIndexOf("\n", offset - 1) + 1;
	if (!/[:\-]\s+$/.test(text.slice(lineStart, offset)) ) return undefined;
	const keyColumn = header[1].length;

	let end = text.indexOf("\n", offset);
	if (end === -1) return text.length;
	for (;;) {
		const next = text.indexOf("\n", end + 1);
		const content = text.slice(end + 1, next === -1 ? text.length : next);
		const indent = content.length - content.trimStart().length;
		if (content.trim() !== "" && indent <= keyColumn) return end;
		if (next === -1) return text.length;
		end = next;
	}
}

function shellHeredocEnd(text, offset) {
	if (!text.startsWith("<<", offset) || text[offset + 2] === "<") {
		return undefined;
	}
	const opener = /^<<-?\s*(['"]?)(\w+)\1/.exec(text.slice(offset, offset + 80));
	if (!opener) return undefined;
	const terminator = new RegExp(`^\\t*${opener[2]}$`, "m");
	const bodyStart = text.indexOf("\n", offset) + 1;
	if (bodyStart === 0) return text.length;
	const closing = terminator.exec(text.slice(bodyStart));
	return closing ? bodyStart + closing.index + closing[0].length : text.length;
}

const findComments = (language, text) => {
	const comments = [];
	const record = (start, end) => {
		const comment = text.slice(start, end);
		if (!language.keeps?.(comment, text, start)) comments.push([start, end]);
	};

	let offset = 0;
	while (offset < text.length) {
		const literalEnd = language.literalBlock?.(text, offset);
		if (literalEnd !== undefined) {
			offset = literalEnd;
			continue;
		}

		const char = text[offset];
		const quoteOpens =
			language.quotes.includes(char) &&
			(!language.quoteNeedsTokenStart ||
				offset === 0 ||
				/[\s[{,:]/.test(text[offset - 1]));
		if (quoteOpens) {
			offset++;
			while (offset < text.length && text[offset] !== char) {
				offset += text[offset] === "\\" && char === `"` ? 2 : 1;
			}
			offset++;
			continue;
		}

		if (language.block && text.startsWith(language.block[0], offset)) {
			const close = text.indexOf(language.block[1], offset + 2);
			const end = close === -1 ? text.length : close + 2;
			record(offset, end);
			offset = end;
			continue;
		}

		const opensLineComment =
			language.line &&
			text.startsWith(language.line, offset) &&
			(!language.lineNeedsWordStart || startsAWord(text, offset));
		if (opensLineComment) {
			const newline = text.indexOf("\n", offset);
			const end = newline === -1 ? text.length : newline;
			record(offset, end);
			offset = end;
			continue;
		}

		offset++;
	}
	return comments;
};

const withoutComments = (text, comments) => {
	let stripped = text;
	for (const range of comments.toReversed()) {
		const [start, end] = widenToWholeLine(stripped, range);
		stripped = stripped.slice(0, start) + stripped.slice(end);
	}
	return stripped.replace(/^\n+/, "").replace(/\n{3,}/g, "\n\n");
};

const fix = process.argv.includes("--fix");
const files = execFileSync(
	"git",
	["ls-files", "--cached", "--others", "--exclude-standard", "--deduplicate"],
	{ encoding: "utf8" },
)
	.split("\n")
	.filter((file) => file !== "" && file !== "pnpm-lock.yaml");

let found = 0;
for (const file of files) {
	const language = LANGUAGES.find(({ matches }) => matches.test(file));
	if (!language) continue;

	let text;
	try {
		text = readFileSync(file, "utf8");
	} catch (error) {
		if (error.code === "ENOENT") continue;
		throw error;
	}

	const comments = findComments(language, text);
	if (comments.length === 0) continue;

	if (fix) {
		writeFileSync(file, withoutComments(text, comments));
		continue;
	}

	found += comments.length;
	for (const [start] of comments) {
		const line = text.slice(0, start).split("\n").length;
		console.error(`${file}:${line}: comments are banned (${language.name})`);
	}
}

if (found > 0) {
	console.error(
		`\n${found} comment${found === 1 ? "" : "s"}. Run pnpm lint:fix to delete them.`,
	);
	process.exit(1);
}
