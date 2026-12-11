import fsSync from "node:fs";
import fs from "node:fs/promises";

export interface SerialRunnerOptions {
	debounceMs?: number;
}

export interface SerialRunner {
	trigger: () => void;
}

export const createSerialRunner = (
	task: () => Promise<void>,
	{ debounceMs = 40 }: SerialRunnerOptions = {},
): SerialRunner => {
	let timer: NodeJS.Timeout | undefined;
	let running: Promise<void> | undefined;
	let queued = false;

	const run = async () => {
		running = (async () => {
			try {
				await task();
			} catch (error) {
				console.error(error);
			}
		})();

		await running;
		running = undefined;

		if (queued) {
			queued = false;
			await run();
		}
	};

	return {
		trigger: () => {
			if (timer) clearTimeout(timer);
			timer = setTimeout(() => {
				timer = undefined;
				if (running) {
					queued = true;
					return;
				}
				void run();
			}, debounceMs);
		},
	};
};

export interface DirectoryWatcher {
	close: () => void;
}

export const watchDirectories = async (
	directories: string[],
	onChange: (directory: string, fileName: string | null) => void,
): Promise<DirectoryWatcher> => {
	const watchers: fsSync.FSWatcher[] = [];

	for (const directory of directories) {
		const exists = await fs
			.stat(directory)
			.then((stats) => stats.isDirectory())
			.catch(() => false);

		if (!exists) continue;

		const watcher = fsSync.watch(
			directory,
			{ recursive: true },
			(_event, fileName) => onChange(directory, fileName as string | null),
		);
		watcher.on("error", (error) => {
			console.error(`[watch] ${directory}:`, error);
		});
		watchers.push(watcher);
	}

	return {
		close: () => {
			for (const watcher of watchers) watcher.close();
		},
	};
};
