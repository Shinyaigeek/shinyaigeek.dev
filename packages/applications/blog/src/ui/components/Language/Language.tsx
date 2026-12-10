import type { FunctionComponent, ReactElement } from "react";
import { Language as LanguageCode } from "../../../build/model/language/language.entity";
import { siteOrigin } from "../../../universal/site-origin";
import {
	languageArrow,
	languageCheck,
	languageDropdown,
	languageName,
	language as languageStyle,
	languageTrigger,
	languageWrapper,
} from "./Language.module.css";

interface Props {
	currentLanguage: LanguageCode;
	currentPath: string;
}

const languages: Record<LanguageCode, { name: string; icon: ReactElement }> = {
	ja: {
		name: "日本語",
		icon: (
			<g-emoji fallback-src="/assets/static/jp.png" alias="Japan">
				🇯🇵
			</g-emoji>
		),
	},
	en: {
		name: "English",
		icon: (
			<span>
				<g-emoji fallback-src="/assets/static/us.png" alias="America">
					🇺🇸
				</g-emoji>
				<g-emoji fallback-src="/assets/static/gb.png" alias="United States">
					🇬🇧
				</g-emoji>
			</span>
		),
	},
};

export const Language: FunctionComponent<Props> = ({
	currentLanguage,
	currentPath,
}) => {
	return (
		<>
			<div className={languageWrapper}>
				<button
					type="button"
					className={languageTrigger}
					data-language-trigger
					aria-label="言語を選択"
					aria-expanded="false"
				>
					<span role="img" aria-label="current language">
						{languages[currentLanguage].icon}
					</span>
					<svg
						width="16"
						height="16"
						viewBox="0 0 16 16"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
						className={languageArrow}
						role="img"
						aria-label="ドロップダウン矢印"
					>
						<path
							d="M4 6L8 10L12 6"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
				</button>
			</div>
			<div
				className={languageDropdown}
				data-language-dropdown
				style={{ display: "none" }}
			>
				{Object.values(LanguageCode).map((language) => {
					const { name, icon } = languages[language];
					const isActive = language === currentLanguage;
					return (
						<a
							key={language}
							href={`${siteOrigin(language)}${currentPath}`}
							className={`${languageStyle} ${isActive ? "active" : ""}`}
						>
							<span role="img" aria-label="country">
								{icon}
							</span>
							<span className={languageName}>{name}</span>
							{isActive && (
								<svg
									width="16"
									height="16"
									viewBox="0 0 16 16"
									fill="none"
									xmlns="http://www.w3.org/2000/svg"
									className={languageCheck}
									role="img"
									aria-label="選択中"
								>
									<path
										d="M13.5 4.5L6 12L2.5 8.5"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
								</svg>
							)}
						</a>
					);
				})}
			</div>
		</>
	);
};
