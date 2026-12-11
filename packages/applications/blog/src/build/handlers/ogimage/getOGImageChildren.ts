import { Language } from "../../model/language/language.entity";
import { fleetChildren } from "../fleet/getFleetChildren/getFleetChildren";
import { blogChildren } from "../post/getBlogChildren/getBlogChildren";

export const getJapaneseOGImageChildren = () =>
	blogChildren(Language.ja, "/ogp.png");

export const getEnglishOGImageChildren = () =>
	blogChildren(Language.en, "/ogp.png");

export const getJapaneseFleetOGImageChildren = () =>
	fleetChildren(Language.ja, "/ogp.png");

export const getEnglishFleetOGImageChildren = () =>
	fleetChildren(Language.en, "/ogp.png");
