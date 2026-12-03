import type { FunctionComponent } from "react";
import { image, monogram, small, tile } from "./company-logo.module.css";

interface Props {
	company: string;
	/** A file under `src/assets/static/companies/`. */
	logo?: string;
	size?: "small" | "medium";
}

const LEGAL_FORM = /^株式会社\s*/;

/**
 * Decorative in both forms: the company's name is always the text next to it.
 */
export const CompanyLogo: FunctionComponent<Props> = ({
	company,
	logo,
	size = "medium",
}) => {
	const sizeClass = size === "small" ? ` ${small}` : "";
	const pixels = size === "small" ? 32 : 40;

	if (!logo) {
		return (
			<span className={`${tile} ${monogram}${sizeClass}`} aria-hidden="true">
				{company.replace(LEGAL_FORM, "").charAt(0).toUpperCase()}
			</span>
		);
	}

	return (
		<span className={`${tile}${sizeClass}`}>
			<img
				className={image}
				src={`/assets/static/companies/${logo}`}
				alt=""
				width={pixels}
				height={pixels}
				loading="lazy"
				decoding="async"
			/>
		</span>
	);
};
