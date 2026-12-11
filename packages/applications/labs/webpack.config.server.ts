import { webpackBaseConfig } from "build-tool";
import MiniCssExtractPlugin from "mini-css-extract-plugin";
import type webpack from "webpack";
import { merge } from "webpack-merge";
import { LABS_DIST_DIRECTORY } from "./tools/build-utility.ts";

const config: webpack.Configuration = merge(
	{
		entry: {
			build: "./src/build/build.ts",
		},
		mode: "production",
		output: {
			filename: "[name].js",
			path: LABS_DIST_DIRECTORY,
			chunkFormat: "module",
			library: {
				type: "module",
			},
		},
		experiments: {
			outputModule: true,
		},
		target: "node",
		module: {
			rules: [
				{
					test: /\.css$/i,
					use: [MiniCssExtractPlugin.loader],
				},
			],
		},
		plugins: [
			new MiniCssExtractPlugin({
				filename: "ignored.css",
			}),
		],
	},
	webpackBaseConfig,
);

export default config;
