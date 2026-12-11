import { Language } from "../model/language/language.entity";

export const siteBaseUrl = (language: Language) =>
	`https://${language}.shinyaigeek.dev`;

export const authorProfiles = {
	github: "https://github.com/Shinyaigeek",
	x: "https://x.com/Shinyaigeek",
	linkedin: "https://www.linkedin.com/in/shinyaigeek/",
} as const;

export const siteDescription = (language: Language) =>
	language === Language.ja
		? "Web が好きなオタクのブログ. 主にweb開発の知見について喋ります"
		: "shinyaigeek.dev is a tech blog by a web developer. I mainly write about web development.";
