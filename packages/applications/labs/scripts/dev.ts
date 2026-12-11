import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
	type DevServer,
	createSerialRunner,
	devError,
	devLog,
	startDevServer,
	style,
	timed,
} from "build-tool/dev-server";
import webpack, { type Compiler } from "webpack";
import { merge } from "webpack-merge";
import clientConfig from "../webpack.config.dev.ts";
import serverConfig from "../webpack.config.server.ts";

const LABS_ROOT = path.resolve(fileURLToPath(import.meta.url), "../..");
const PUBLIC = path.join(LABS_ROOT, "public");
const DIST = path.join(LABS_ROOT, "dist");

const PORT = Number(process.env.LABS_PORT ?? 3002);

const generate = () =>
	new Promise<void>((resolve, reject) => {
		const child = spawn(
			process.execPath,
			["--enable-source-maps", "./dist/build.js"],
			{ cwd: LABS_ROOT, stdio: "inherit" },
		);
		child.on("error", reject);
		child.on("exit", (code) =>
			code === 0
				? resolve()
				: reject(new Error(`generation exited with ${code}`)),
		);
	});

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
	await fs.rm(DIST, { recursive: true, force: true });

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
		webpack(clientConfig),
		reload,
	);

	const firstServerBuild = watchCompiler(
		"server bundle",
		webpack(
			merge(serverConfig, {
				mode: "development",
				devtool: "source-map",
			}),
		),
		() => regenerate.trigger(),
	);

	await Promise.all([firstClientBuild, firstServerBuild]);
	await timed("generated pages", generate);

	servers.push(
		await startDevServer({
			port: PORT,
			mounts: [{ prefix: "/", directory: PUBLIC }],
		}),
	);

	devLog("");
	devLog(`${style.bold("labs")} http://localhost:${PORT}`);

	const shutdown = () => {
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
