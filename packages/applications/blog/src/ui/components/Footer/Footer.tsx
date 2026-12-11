import { footer } from "./Footer.module.css";

const year = new Date().getFullYear();

export function Footer() {
	return <footer className={footer}>Copyright. {year} Shinyaigeek</footer>;
}
