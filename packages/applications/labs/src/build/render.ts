import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

export const renderDocument = (element: ReactElement) =>
	`<!DOCTYPE html>${renderToStaticMarkup(element)}`;
