import fs from "node:fs/promises";
import type { Plugin } from "ssg-router";
import { LABS_ASSETS_DIRECTORY } from "../../../tools/build-utility";
import type { Context } from "../context";

export const registerBuiltAssetsPlugin: Plugin<Context> = {
	async onRouted(_, context) {
		const builtAssets = await fs.readdir(LABS_ASSETS_DIRECTORY);
		const cssFileNames = builtAssets.filter((asset) => asset.endsWith(".css"));

		if (cssFileNames.length !== 1) {
			throw new Error(
				`Expected 1 css file in ${LABS_ASSETS_DIRECTORY}, got ${cssFileNames.length}`,
			);
		}

		context.builtAssets = {
			css: cssFileNames[0],
		};
	},
};
