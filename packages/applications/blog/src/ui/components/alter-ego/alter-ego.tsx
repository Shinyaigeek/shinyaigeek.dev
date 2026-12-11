import type { FunctionComponent } from "react";
import { Section } from "../section/section";
import { alterEgoFrame, alterEgoFrameWrapper } from "./alter-ego.module.css";

interface Props {
	language: "ja" | "en";
}

const COPY = {
	ja: {
		title: "Alter Ego と話す",
		description: "Shinyaigeek の分身（AI）と日本語で会話できます。",
	},
	en: {
		title: "Talk with my Alter Ego",
		description: "Chat in English with an AI alter ego of Shinyaigeek.",
	},
} as const;

export const AlterEgo: FunctionComponent<Props> = ({ language }) => (
	<Section
		eyebrow="Alter Ego"
		title={COPY[language].title}
		description={COPY[language].description}
	>
		<div className={alterEgoFrameWrapper}>
			<iframe
				className={alterEgoFrame}
				src={`https://alterego.shinyaigeek.dev/embed/${language}`}
				title="Shinyaigeek Alter Ego"
				loading="lazy"
				// oxlint-disable-next-line react/iframe-missing-sandbox -- the frame is cross-origin, so allow-scripts with allow-same-origin cannot reach the parent to strip the sandbox
				sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-storage-access-by-user-activation"
				data-alterego-frame
			/>
		</div>
	</Section>
);
