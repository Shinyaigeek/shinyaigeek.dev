import type { FunctionComponent } from "react";
import { body, surface } from "./fleet-slide.module.css";

interface Props {
	html: string;
	className?: string;
}

export const FleetSlideThumbnail: FunctionComponent<Props> = ({
	html,
	className,
}) => (
	<div
		className={className ? `${surface} ${className}` : surface}
		inert
		aria-hidden="true"
	>
		<div className={body} dangerouslySetInnerHTML={{ __html: html }} />
	</div>
);
