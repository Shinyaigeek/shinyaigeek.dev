import type { Language } from "../language/language.entity";

export interface WorkExperienceMetadata {
	company: string;
	logo?: string;
	startDate: string;
	endDate?: string;
	position?: string;
	role?: string;
	technologies?: string[];
	entries?: Array<{ title: string; url: string }>;
}

export class WorkExperience {
	constructor(
		public readonly metadata: WorkExperienceMetadata,
		public readonly body: string,
		public readonly language: Language,
		public readonly slug: string,
		public readonly markdown: string,
	) {}
}
