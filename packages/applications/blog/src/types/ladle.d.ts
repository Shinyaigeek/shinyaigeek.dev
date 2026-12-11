import type { FC } from "react";

export interface Story<P = Record<string, never>> extends FC<P> {
	storyName?: string;
	args?: Partial<P>;
	argTypes?: Record<string, unknown>;
	parameters?: Record<string, unknown>;
}
