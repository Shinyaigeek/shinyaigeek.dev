import type { FunctionComponent } from "react";
import "../../styles/tokens.css";
import { Footer } from "../Footer/Footer";
import { ShinyaigeekPortrait } from "../ShinyaigeekPortrait/ShinyaigeekPortrait";
import { Header } from "../header/header";
import { inner, root } from "./Layout.module.css";

export type PageKind =
	| "home"
	| "post"
	| "profile"
	| "activity"
	| "fleets"
	| "fleet";

interface LayoutProps {
	language: "ja" | "en";
	currentPath: string;
	page: PageKind;
	children: React.ReactNode;
}

export const Layout: FunctionComponent<LayoutProps> = ({
	language,
	currentPath,
	page,
	children,
}) => (
	<div className={root}>
		<Header language={language} currentPath={currentPath} page={page} />
		<main className={inner}>{children}</main>
		<ShinyaigeekPortrait />
		<Footer />
	</div>
);
