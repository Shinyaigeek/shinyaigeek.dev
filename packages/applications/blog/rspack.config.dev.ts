import type { Configuration } from "@rspack/cli";
import { rspackBaseConfig } from "build-tool";
import { merge } from "webpack-merge";

const configForDevelopment: Configuration = {
	entry: {
		client: "./src/client/main.tsx",
	},
	output: {
		filename: "[name].js",
		cssFilename: "[name].css",
		path: "public/assets",
		clean: false,
	},
	mode: "development",
	devtool: "eval-cheap-module-source-map",
	target: "web",
};

export default merge(rspackBaseConfig, configForDevelopment);
