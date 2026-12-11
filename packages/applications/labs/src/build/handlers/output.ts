import fs from "node:fs/promises";
import nodePath from "node:path";
import type { OutputHandler } from "ssg-router";
import { LABS_PUBLIC_DIRECTORY } from "../../../tools/build-utility";
import type { Context } from "../context";

export const outputPage: OutputHandler<Context> = async ({ path, content }) => {
	const directory = nodePath.join(LABS_PUBLIC_DIRECTORY, path);

	await fs.mkdir(directory, { recursive: true });
	await fs.writeFile(nodePath.join(directory, "index.html"), content);
};
