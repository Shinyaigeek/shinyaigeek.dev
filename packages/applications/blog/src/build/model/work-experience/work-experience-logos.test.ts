import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { isOk, unwrapOk } from "option-t/plain_result";
import { describe, expect, it } from "vitest";
import { extractWorkExperienceMetadata } from "./extract-work-experience-metadata";

const EXPERIENCES = join(__dirname, "../../../profile/working-experience");
const LOGOS = join(__dirname, "../../../assets/static/companies");

describe("the profile's work experiences", () => {
	const sources = readdirSync(EXPERIENCES).flatMap((slug) =>
		readdirSync(join(EXPERIENCES, slug)).map((file) => `${slug}/${file}`),
	);

	it.each(sources)("%s names a logo that exists", (source) => {
		const result = extractWorkExperienceMetadata(
			readFileSync(join(EXPERIENCES, source), "utf8"),
		);
		expect(isOk(result)).toBe(true);

		const { logo } = unwrapOk(result).metadata;
		if (logo !== undefined) {
			expect(existsSync(join(LOGOS, logo))).toBe(true);
		}
	});
});
