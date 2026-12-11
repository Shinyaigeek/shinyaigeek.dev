import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { type Compiler, rspack } from "@rspack/core";
import {
	type DevServer,
	createSerialRunner,
	devError,
	devLog,
	startDevServer,
	style,
	timed,
	watchDirectories,
} from "build-tool/dev-server";
import { merge } from "webpack-merge";
import clientConfig from "../rspack.config.dev.ts";
import serverConfig from "../rspack.config.server.ts";

const BLOG_ROOT = path.resolve(fileURLToPath(import.meta.url), "../..");
const PUBLIC = path.join(BLOG_ROOT, "public");

const JAPANESE_PORT = Number(process.env.BLOG_PORT ?? 3000);
const ENGLISH_PORT = JAPANESE_PORT + 1;

const CONTENT_DIRECTORIES = ["src/articles", "src/fleets", "src/profile"].map(
	(directory) => path.join(BLOG_ROOT, directory),
);
const ASSETS_DIRECTORY = path.join(BLOG_ROOT, "src/assets");

const run = (command: string, args: string[]) =>
	new Promise<void>((resolve, reject) => {
		const child = spawn(command, args, {
			cwd: BLOG_ROOT,
			stdio: "inherit",
			env: { ...process.env, SSG_SKIP_OG_IMAGES: "1" },
		});
		child.on("error", reject);
		child.on("exit", (code) =>
			code === 0
				? resolve()
				: reject(new Error(`${command} ${args.join(" ")} exited with ${code}`)),
		);
	});

const binary = (name: string) =>
	path.join(BLOG_ROOT, "node_modules/.bin", name);

const generate = () =>
	run(process.execPath, ["--enable-source-maps", "./dist/build.js"]);

const copyAssets = () =>
	fs.cp(ASSETS_DIRECTORY, path.join(PUBLIC, "assets"), { recursive: true });

const watchCompiler = (
	label: string,
	compiler: Compiler,
	onRebuilt: () => void,
): Promise<void> => {
	let first = true;

	return new Promise<void>((resolve) => {
		compiler.watch({ aggregateTimeout: 20 }, (error, stats) => {
			if (error) {
				devError(`${label} failed`, error);
				return;
			}

			if (stats?.hasErrors()) {
				devError(`${label} failed`);
				console.error(stats.toString({ colors: true, preset: "errors-only" }));
				return;
			}

			const duration = ((stats?.endTime ?? 0) - (stats?.startTime ?? 0)) / 1000;
			devLog(`${label} ${style.dim(`${duration.toFixed(2)}s`)}`);

			if (first) {
				first = false;
				resolve();
				return;
			}

			onRebuilt();
		});
	});
};

const main = async () => {
	await fs.rm(PUBLIC, { recursive: true, force: true });
	await fs.mkdir(path.join(PUBLIC, "assets"), { recursive: true });

	await timed("css module typings", () => run(binary("tcm"), ["src"]));
	await copyAssets();

	const servers: DevServer[] = [];
	const reload = () => {
		for (const server of servers) server.reload();
	};

	const regenerate = createSerialRunner(async () => {
		await timed("generated pages", generate);
		reload();
	});

	const firstClientBuild = watchCompiler(
		"client bundle",
		rspack(clientConfig),
		reload,
	);

	const firstServerBuild = watchCompiler(
		"server bundle",
		rspack(
			merge(serverConfig, {
				mode: "development",
				devtool: "source-map",
			}),
		),
		() => regenerate.trigger(),
	);

	await Promise.all([firstClientBuild, firstServerBuild]);
	await timed("generated pages", generate);

	await watchDirectories(CONTENT_DIRECTORIES, () => regenerate.trigger());

	const copyRunner = createSerialRunner(async () => {
		await copyAssets();
		reload();
	});
	await watchDirectories([ASSETS_DIRECTORY], () => copyRunner.trigger());

	const typings = spawn(binary("tcm"), ["src", "--watch"], {
		cwd: BLOG_ROOT,
		stdio: "ignore",
	});

	servers.push(
		await startDevServer({
			port: JAPANESE_PORT,
			mounts: [
				{ prefix: "/assets", directory: path.join(PUBLIC, "assets") },
				{ prefix: "/", directory: path.join(PUBLIC, "ja") },
			],
		}),
		await startDevServer({
			port: ENGLISH_PORT,
			mounts: [
				{ prefix: "/assets", directory: path.join(PUBLIC, "assets") },
				{ prefix: "/", directory: path.join(PUBLIC, "en") },
			],
		}),
	);

	devLog("");
	devLog(`${style.bold("日本語")}  http://localhost:${JAPANESE_PORT}`);
	devLog(`${style.bold("English")} http://localhost:${ENGLISH_PORT}`);
	devLog(
		style.dim(
			"OG images are not generated in dev; run `pnpm build` for those.",
		),
	);

	const shutdown = () => {
		typings.kill();
		void Promise.all(servers.map((server) => server.close())).then(() =>
			process.exit(0),
		);
	};
	process.on("SIGINT", shutdown);
	process.on("SIGTERM", shutdown);
};

main().catch((error) => {
	devError("dev server failed to start", error);
	process.exit(1);
});
