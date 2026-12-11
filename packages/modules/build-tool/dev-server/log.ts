const DIM = "\u001B[2m";
const BOLD = "\u001B[1m";
const RED = "\u001B[31m";
const RESET = "\u001B[0m";

export const style = {
	dim: (text: string) => `${DIM}${text}${RESET}`,
	bold: (text: string) => `${BOLD}${text}${RESET}`,
	red: (text: string) => `${RED}${text}${RESET}`,
};

const clock = () => new Date().toLocaleTimeString("en-GB", { hour12: false });

export const devLog = (message: string) => {
	console.log(`${DIM}[${clock()}]${RESET} ${message}`);
};

export const devError = (message: string, error?: unknown) => {
	console.error(`${DIM}[${clock()}]${RESET} ${RED}${message}${RESET}`);
	if (error !== undefined) console.error(error);
};

export const timed = async <T>(
	label: string,
	task: () => Promise<T>,
): Promise<T> => {
	const startedAt = performance.now();
	const result = await task();
	const duration = (performance.now() - startedAt) / 1000;
	devLog(`${label} ${DIM}${duration.toFixed(2)}s${RESET}`);
	return result;
};
