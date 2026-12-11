import type { GenerateHandler } from "ssg-router";
import type { Context } from "../../context/context";
import { authorProfiles, siteBaseUrl } from "../site-metadata";

const LIFETIME_MS = 364 * 24 * 60 * 60 * 1000;

export const generateSecurityTxt: GenerateHandler<Context> = async ({
	context,
}) => {
	const baseUrl = siteBaseUrl(context.language);

	return `${[
		`Contact: ${authorProfiles.github}`,
		`Contact: ${authorProfiles.x}`,
		`Expires: ${new Date(Date.now() + LIFETIME_MS).toISOString()}`,
		"Preferred-Languages: ja, en",
		`Canonical: ${baseUrl}/.well-known/security.txt`,
	].join("\n")}\n`;
};
