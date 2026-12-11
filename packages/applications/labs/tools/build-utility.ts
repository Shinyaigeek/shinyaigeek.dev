import path from "node:path";

export const LABS_DIST_DIRECTORY = path.resolve(process.cwd(), "dist");

export const LABS_PUBLIC_DIRECTORY = path.resolve(process.cwd(), "public");

export const LABS_ASSETS_DIRECTORY = path.join(LABS_PUBLIC_DIRECTORY, "assets");
