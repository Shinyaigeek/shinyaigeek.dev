export interface ContributionDay {
	date: string;
	count: number;
	level: number;
}

export interface ContributionWeek {
	days: ContributionDay[];
}

export class ContributionCalendar {
	constructor(
		public readonly totalContributions: number,
		public readonly weeks: ContributionWeek[],
	) {}
}
