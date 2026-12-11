import { Language } from "../model/language/language.entity";

export const languagePrefix = (language: Language): "" | "/en" =>
	language === Language.ja ? "" : "/en";

export const sitePath = (path: string) =>
	path.replace(/^\/en(?=\/|$)/, "") || "/";
