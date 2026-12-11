export const Language = {
	ja: "ja",
	en: "en",
} as const;

export type Language = (typeof Language)[keyof typeof Language];
