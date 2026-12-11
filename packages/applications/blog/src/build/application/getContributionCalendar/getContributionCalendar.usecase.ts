import { isErr, unwrapErr, unwrapOk } from "option-t/plain_result";
import type { ContributionCalendar } from "../../model/github-activity/contribution-calendar.entity";
import type { ContributionCalendarRepository } from "../../model/github-activity/contribution-calendar.repository";

export class GetContributionCalendarUsecase {
	constructor(private repository: ContributionCalendarRepository) {}

	public async getContributionCalendarOrNull(): Promise<ContributionCalendar | null> {
		const result = await this.repository.getContributionCalendar();

		if (isErr(result)) {
			console.warn(
				`[activity] contribution calendar unavailable: ${
					unwrapErr(result).message
				}`,
			);
			return null;
		}

		return unwrapOk(result);
	}
}
