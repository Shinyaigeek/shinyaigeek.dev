import { Router } from "ssg-router";
import type { Context } from "./context";
import { outputPage } from "./handlers/output";
import {
	generatePrerender2Page,
	generatePrerender2SubPage,
} from "./handlers/projects/prerender2/generate";
import { generateTopPage } from "./handlers/top/generate";
import { registerBuiltAssetsPlugin } from "./plugin/built-assets";

const router = new Router<Context>();

router.register(registerBuiltAssetsPlugin);

router.on("/", {
	generate: generateTopPage,
	output: outputPage,
});

router.on("/projects/prerender2/", {
	generate: generatePrerender2Page,
	output: outputPage,
});
router.on("/projects/prerender2/subpage/", {
	generate: generatePrerender2SubPage,
	output: outputPage,
});

router.out().catch((error) => {
	console.error(error);
	process.exit(1);
});
