import { webpackBaseConfig } from "build-tool";
import MiniCssExtractPlugin from "mini-css-extract-plugin";
import type webpack from "webpack";
import { merge } from "webpack-merge";
import { LABS_ASSETS_DIRECTORY } from "./tools/build-utility.ts";

const config: webpack.Configuration = merge(
	{
		entry: {
			client: "./src/client/index.ts",
		},
		mode: "development",
		devtool: "eval-cheap-module-source-map",
		output: {
			filename: "[name].js",
			path: LABS_ASSETS_DIRECTORY,
		},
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
				filename: "[name].css",
			}),
		],
	},
	webpackBaseConfig,
);

export default config;
