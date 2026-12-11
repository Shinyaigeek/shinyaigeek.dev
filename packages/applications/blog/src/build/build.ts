import { Router } from "ssg-router";
import type { Context } from "./context/context";
import {
	generateActivityMarkdown,
	generateActivityPage,
} from "./handlers/activity/generate";
import { outputActivityPage } from "./handlers/activity/output";
import { generateFleetPage } from "./handlers/fleet/generate";
import {
	getEnglishFleetChildren,
	getEnglishFleetMarkdownChildren,
	getJapaneseFleetChildren,
	getJapaneseFleetMarkdownChildren,
} from "./handlers/fleet/getFleetChildren/getFleetChildren";
import { generateFleetMarkdown } from "./handlers/fleet/markdown";
import { outputFleetPage } from "./handlers/fleet/output";
import {
	generateFleetsMarkdown,
	generateFleetsPage,
} from "./handlers/fleets/generate";
import { outputFleetsPage } from "./handlers/fleets/output";
import {
	generateIndexMarkdown,
	generateIndexPage,
} from "./handlers/index/generate";
import { outputIndexPage } from "./handlers/index/output";
import { generateLlmsFullTxt, generateLlmsTxt } from "./handlers/llms/generate";
import { outputLlmsTxt } from "./handlers/llms/output";
import {
	generateActivityOGImagePage,
	generateBlogIndexOGImagePage,
	generateBlogPostOGImagePage,
	generateFleetOGImagePage,
	generateFleetsOGImagePage,
	generateProfileOGImagePage,
	generateTopOGImagePage,
} from "./handlers/ogimage/generate";
import {
	getEnglishFleetOGImageChildren,
	getEnglishOGImageChildren,
	getJapaneseFleetOGImageChildren,
	getJapaneseOGImageChildren,
} from "./handlers/ogimage/getOGImageChildren";
import { outputOGImagePage } from "./handlers/ogimage/output";
import { generateBlogPostPage } from "./handlers/post/children/generate";
import { generateBlogPostMarkdown } from "./handlers/post/children/markdown/generate";
import { outputBlogPostMarkdown } from "./handlers/post/children/markdown/output";
import { outputBlogPostPage } from "./handlers/post/children/output";
import {
	generateBlogIndexMarkdown,
	generateBlogIndexPage,
} from "./handlers/post/generate";
import {
	getEnglishBlogChildren,
	getEnglishBlogMarkdownChildren,
	getJapaneseBlogChildren,
	getJapaneseBlogMarkdownChildren,
} from "./handlers/post/getBlogChildren/getBlogChildren";
import { outputBlogIndexPage } from "./handlers/post/output";
import {
	generateProfileMarkdown,
	generateProfilePage,
} from "./handlers/profile/generate";
import { outputProfilePage } from "./handlers/profile/output";
import { generateRobotsTxt } from "./handlers/robots/generate";
import { outputRobotsTxt } from "./handlers/robots/output";
import { generateRssPage } from "./handlers/rss/generate";
import { outputRssPage } from "./handlers/rss/output";
import { generateSecurityTxt } from "./handlers/security/generate";
import { generateAgentJson } from "./handlers/agent/generate";
import { generateSitemapPage } from "./handlers/sitemap/generate";
import { outputSitemapPage } from "./handlers/sitemap/output";
import { outputFile } from "./handlers/write-output";
import { registerBuiltAssetsPlugin } from "./plugin/built-assets";
import { registerLanguagePlugin } from "./plugin/language";

const shouldGenerateOGImages = process.env.SSG_SKIP_OG_IMAGES !== "1";

const router = new Router<Context>();

const pendingRegistrations: Promise<void>[] = [];

router.register(registerLanguagePlugin);
router.register(registerBuiltAssetsPlugin);

router.on("/", {
	generate: generateIndexPage,
	output: outputIndexPage,
});
router.on("/en/", {
	generate: generateIndexPage,
	output: outputIndexPage,
});
router.on("/post/", {
	generate: generateBlogIndexPage,
	output: outputBlogIndexPage,
});
router.on("/en/post/", {
	generate: generateBlogIndexPage,
	output: outputBlogIndexPage,
});
for (const [path, generate] of [
	["/index.md", generateIndexMarkdown],
	["/post/index.md", generateBlogIndexMarkdown],
	["/profile/index.md", generateProfileMarkdown],
	["/activity/index.md", generateActivityMarkdown],
	["/fleets/index.md", generateFleetsMarkdown],
] as const) {
	router.on(path, { generate, output: outputFile });
	router.on(`/en${path}`, { generate, output: outputFile });
}
pendingRegistrations.push(
	router.onChildren(getJapaneseBlogChildren, {
		generate: generateBlogPostPage,
		output: outputBlogPostPage,
	}),
	router.onChildren(getEnglishBlogChildren, {
		generate: generateBlogPostPage,
		output: outputBlogPostPage,
	}),
	router.onChildren(getJapaneseBlogMarkdownChildren, {
		generate: generateBlogPostMarkdown,
		output: outputBlogPostMarkdown,
	}),
	router.onChildren(getEnglishBlogMarkdownChildren, {
		generate: generateBlogPostMarkdown,
		output: outputBlogPostMarkdown,
	}),
);
router.on("/profile/", {
	generate: generateProfilePage,
	output: outputProfilePage,
});
router.on("/en/profile/", {
	generate: generateProfilePage,
	output: outputProfilePage,
});
router.on("/activity/", {
	generate: generateActivityPage,
	output: outputActivityPage,
});
router.on("/en/activity/", {
	generate: generateActivityPage,
	output: outputActivityPage,
});
router.on("/fleets/", {
	generate: generateFleetsPage,
	output: outputFleetsPage,
});
router.on("/en/fleets/", {
	generate: generateFleetsPage,
	output: outputFleetsPage,
});
pendingRegistrations.push(
	router.onChildren(getJapaneseFleetChildren, {
		generate: generateFleetPage,
		output: outputFleetPage,
	}),
	router.onChildren(getEnglishFleetChildren, {
		generate: generateFleetPage,
		output: outputFleetPage,
	}),
	router.onChildren(getJapaneseFleetMarkdownChildren, {
		generate: generateFleetMarkdown,
		output: outputFile,
	}),
	router.onChildren(getEnglishFleetMarkdownChildren, {
		generate: generateFleetMarkdown,
		output: outputFile,
	}),
);
router.on("/rss.xml", {
	generate: generateRssPage,
	output: outputRssPage,
});
router.on("/en/rss.xml", {
	generate: generateRssPage,
	output: outputRssPage,
});
router.on("/sitemap.xml", {
	generate: generateSitemapPage,
	output: outputSitemapPage,
});
router.on("/en/sitemap.xml", {
	generate: generateSitemapPage,
	output: outputSitemapPage,
});
router.on("/llms.txt", {
	generate: generateLlmsTxt,
	output: outputLlmsTxt,
});
router.on("/en/llms.txt", {
	generate: generateLlmsTxt,
	output: outputLlmsTxt,
});
router.on("/llms-full.txt", {
	generate: generateLlmsFullTxt,
	output: outputFile,
});
router.on("/en/llms-full.txt", {
	generate: generateLlmsFullTxt,
	output: outputFile,
});
router.on("/robots.txt", {
	generate: generateRobotsTxt,
	output: outputRobotsTxt,
});
router.on("/en/robots.txt", {
	generate: generateRobotsTxt,
	output: outputRobotsTxt,
});
router.on("/.well-known/security.txt", {
	generate: generateSecurityTxt,
	output: outputFile,
});
router.on("/en/.well-known/security.txt", {
	generate: generateSecurityTxt,
	output: outputFile,
});
router.on("/.well-known/agent.json", {
	generate: generateAgentJson,
	output: outputFile,
});
router.on("/en/.well-known/agent.json", {
	generate: generateAgentJson,
	output: outputFile,
});
if (shouldGenerateOGImages) {
	router.on("/ogp.png", {
		generate: generateTopOGImagePage,
		output: outputOGImagePage,
	});
	router.on("/en/ogp.png", {
		generate: generateTopOGImagePage,
		output: outputOGImagePage,
	});
	router.on("/profile/ogp.png", {
		generate: generateProfileOGImagePage,
		output: outputOGImagePage,
	});
	router.on("/en/profile/ogp.png", {
		generate: generateProfileOGImagePage,
		output: outputOGImagePage,
	});
	router.on("/activity/ogp.png", {
		generate: generateActivityOGImagePage,
		output: outputOGImagePage,
	});
	router.on("/en/activity/ogp.png", {
		generate: generateActivityOGImagePage,
		output: outputOGImagePage,
	});
	router.on("/post/ogp.png", {
		generate: generateBlogIndexOGImagePage,
		output: outputOGImagePage,
	});
	router.on("/en/post/ogp.png", {
		generate: generateBlogIndexOGImagePage,
		output: outputOGImagePage,
	});
	router.on("/fleets/ogp.png", {
		generate: generateFleetsOGImagePage,
		output: outputOGImagePage,
	});
	router.on("/en/fleets/ogp.png", {
		generate: generateFleetsOGImagePage,
		output: outputOGImagePage,
	});
	pendingRegistrations.push(
		router.onChildren(getJapaneseFleetOGImageChildren, {
			generate: generateFleetOGImagePage,
			output: outputOGImagePage,
		}),
		router.onChildren(getEnglishFleetOGImageChildren, {
			generate: generateFleetOGImagePage,
			output: outputOGImagePage,
		}),
		router.onChildren(getJapaneseOGImageChildren, {
			generate: generateBlogPostOGImagePage,
			output: outputOGImagePage,
		}),
		router.onChildren(getEnglishOGImageChildren, {
			generate: generateBlogPostOGImagePage,
			output: outputOGImagePage,
		}),
	);
}

try {
	await Promise.all(pendingRegistrations);
	await router.out();
} catch (error) {
	console.error(error);
	process.exit(1);
}
