import type { DOMAttributes } from "react";

type CustomElement<T> = Partial<T & DOMAttributes<T> & { children: unknown }>;

declare module "react" {
	namespace JSX {
		interface IntrinsicElements {
			"g-emoji": CustomElement<{
				"fallback-src": string;
				alias: string;
			}>;
		}
	}
}
