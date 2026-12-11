import fs from "node:fs/promises";
import nodePath from "node:path";
import type { GenerateOutput, OutputHandler } from "ssg-router";
import type { Context } from "../context/context";
import { sitePath } from "./site-path";

const outputPath = (path: string, language: string) =>
	`./public/${language}${sitePath(path)}`;

export const writePage = async (
	path: string,
	content: GenerateOutput,
	context: Context,
) => {
	const directory = outputPath(path, context.language);
	await fs.mkdir(directory, { recursive: true });
	await fs.writeFile(nodePath.resolve(directory, "index.html"), content);
};

export const writeFile = async (
	path: string,
	content: GenerateOutput,
	context: Context,
) => {
	const filePath = outputPath(path, context.language);
	await fs.mkdir(nodePath.dirname(filePath), { recursive: true });
	await fs.writeFile(filePath, content);
};

export const outputFile: OutputHandler<Context> = async ({
	path,
	content,
	context,
}) => {
	await writeFile(path, content, context);
};
