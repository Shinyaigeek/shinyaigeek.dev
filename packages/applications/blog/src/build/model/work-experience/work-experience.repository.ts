import {
	type Result,
	createErr,
	createOk,
	isErr,
	unwrapErr,
	unwrapOk,
} from "option-t/plain_result";
import type { FileIOInfrastructureInterface } from "../../infrastructure/file-io/file-io.interface";
import type { FilePathInfrastructureInterface } from "../../infrastructure/file-path/file-path.interface";
import type { Language } from "../language/language.entity";
import { parseWorkExperienceContent } from "./parse-work-experience-content";
import { WorkExperience } from "./work-experience.entity";

const employmentRank = (position?: string): number => {
	const normalized = position?.toLowerCase() ?? "";

	if (normalized.includes("full-time")) {
		return 0;
	}

	if (normalized.includes("intern")) {
		return 2;
	}

	return 1;
};

const toTime = (date: string) => new Date(date.replace("/", "-")).getTime();

export class WorkExperienceRepository {
	constructor(
		private fileIOInfrastructure: FileIOInfrastructureInterface,
		private filePathInfrastructure: FilePathInfrastructureInterface,
	) {}

	public async getWorkExperience(
		company: string,
		language: Language,
	): Promise<Result<WorkExperience, Error>> {
		const experiencePath = this.filePathInfrastructure.resolve(
			process.cwd(),
			"src/profile/working-experience",
			company,
			`${language}.mdx`,
		);

		const experienceContent =
			await this.fileIOInfrastructure.readFile(experiencePath);

		const parseResult = await parseWorkExperienceContent(experienceContent);

		if (isErr(parseResult)) {
			return parseResult;
		}

		const { metadata, body, markdown } = unwrapOk(parseResult);

		return createOk(
			new WorkExperience(metadata, body, language, company, markdown),
		);
	}

	public async getAllWorkExperiences(
		language: Language,
	): Promise<Result<WorkExperience[], Error>> {
		const workExperienceDir = this.filePathInfrastructure.resolve(
			process.cwd(),
			"src/profile/working-experience",
		);

		const companyDirs =
			await this.fileIOInfrastructure.readDirectory(workExperienceDir);

		const experiences: WorkExperience[] = [];
		const errors: Error[] = [];

		for (const companyDir of companyDirs) {
			const mdPath = this.filePathInfrastructure.resolve(
				workExperienceDir,
				companyDir,
				`${language}.mdx`,
			);

			try {
				await this.fileIOInfrastructure.readFile(mdPath);
				const result = await this.getWorkExperience(companyDir, language);

				if (isErr(result)) {
					errors.push(unwrapErr(result));
				} else {
					experiences.push(unwrapOk(result));
				}
			} catch {}
		}

		if (errors.length > 0) {
			return createErr(new AggregateError(errors));
		}

		experiences.sort((a, b) => {
			const endA = a.metadata.endDate
				? toTime(a.metadata.endDate)
				: Number.POSITIVE_INFINITY;
			const endB = b.metadata.endDate
				? toTime(b.metadata.endDate)
				: Number.POSITIVE_INFINITY;

			if (endA !== endB) {
				return endB - endA;
			}

			const rankA = employmentRank(a.metadata.position);
			const rankB = employmentRank(b.metadata.position);

			if (rankA !== rankB) {
				return rankA - rankB;
			}

			return toTime(b.metadata.startDate) - toTime(a.metadata.startDate);
		});

		return createOk(experiences);
	}
}
