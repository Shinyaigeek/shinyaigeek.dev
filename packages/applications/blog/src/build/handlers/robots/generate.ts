import type { GenerateHandler } from "ssg-router";
import type { Context } from "../../context/context";
import { siteBaseUrl } from "../site-metadata";

export const generateRobotsTxt: GenerateHandler<Context> = async ({
	context,
}) => {
	const baseUrl = siteBaseUrl(context.language);

	return `${[
		"User-agent: *",
		"Allow: /",
		"",
		...AI_AGENTS.map((agent) => `User-agent: ${agent}`),
		"Allow: /",
		"",
		`# llms.txt (https://llmstxt.org/): ${baseUrl}/llms.txt`,
		`# Every article and fleet in one file: ${baseUrl}/llms-full.txt`,
		"# Every page is also served as Markdown at <its path>index.md",
		`# Machine routes as JSON: ${baseUrl}/.well-known/agent.json`,
		"",
		`Sitemap: ${baseUrl}/sitemap.xml`,
	].join("\n")}\n`;
};

const AI_AGENTS = [
	"GPTBot",
	"OAI-SearchBot",
	"ChatGPT-User",
	"ClaudeBot",
	"Claude-SearchBot",
	"Claude-User",
	"PerplexityBot",
	"Perplexity-User",
	"Google-Extended",
	"Applebot-Extended",
	"Meta-ExternalAgent",
	"Amazonbot",
	"CCBot",
	"DuckAssistBot",
	"MistralAI-User",
];
