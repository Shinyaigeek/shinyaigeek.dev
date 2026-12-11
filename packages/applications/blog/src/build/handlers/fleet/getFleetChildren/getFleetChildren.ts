import { isErr, unwrapErr, unwrapOk } from "option-t/plain_result";
import { GetFleetsUsecase } from "../../../application/getFleets/getFleets.usecase";
import { NodeFileIOInfrastructure } from "../../../infrastructure/file-io/node-file-io";
import { NodeFilePathImplementation } from "../../../infrastructure/file-path/node-file-path";
import { FleetRepository } from "../../../model/fleet/fleet.repository";
import { Language } from "../../../model/language/language.entity";
import { MARKDOWN_SUFFIX } from "../../post/getBlogChildren/getBlogChildren";
import { languagePrefix } from "../../site-path";

export const fleetChildren = async (
	language: Language,
	suffix: "/" | "/ogp.png" | typeof MARKDOWN_SUFFIX,
): Promise<string[]> => {
	const fleetRepository = new FleetRepository(
		new NodeFileIOInfrastructure(),
		new NodeFilePathImplementation(),
	);

	const fleetResults = await new GetFleetsUsecase(fleetRepository).getFleets(
		language,
	);
	if (isErr(fleetResults)) {
		throw unwrapErr(fleetResults);
	}

	const prefix = languagePrefix(language);

	return unwrapOk(fleetResults).map(
		(fleet) => `${prefix}/fleets/${fleet.metadata.path}${suffix}`,
	);
};

export const getJapaneseFleetChildren = () => fleetChildren(Language.ja, "/");

export const getEnglishFleetChildren = () => fleetChildren(Language.en, "/");

export const getJapaneseFleetMarkdownChildren = () =>
	fleetChildren(Language.ja, MARKDOWN_SUFFIX);

export const getEnglishFleetMarkdownChildren = () =>
	fleetChildren(Language.en, MARKDOWN_SUFFIX);
