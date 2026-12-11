import type { FleetContent } from "../../model/fleet/fleet.entity";
import { Language } from "../../model/language/language.entity";

export const fleetDescription = (fleet: FleetContent, language: Language) =>
	fleet.metadata.description ??
	(language === Language.ja
		? `${fleet.metadata.title} - スライド形式のちょっとしたアイデアや学習記録`
		: `${fleet.metadata.title} - a quick idea or learning note in slide format`);
