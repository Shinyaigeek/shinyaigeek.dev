import { Content } from "../content/content.entity";
import type { Language } from "../language/language.entity";

export interface BlogMetadata {
	title: string;
	tags: string[];
	description: string;
	publishedAt: string;
	updatedAt: string;
	path: string;
	headings?: {
		href: string;
		content: string;
	}[];
}

export class BlogContent extends Content {
	public metadata: BlogMetadata;
	public language: Language;
	public markdown: string;

	constructor(
		metadata: BlogMetadata,
		body: string,
		language: Language,
		markdown: string,
	) {
		super(body);
		this.metadata = metadata;
		this.language = language;
		this.markdown = markdown;
	}
}
