import fs from "node:fs/promises";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";
import { OGImageTemplate } from "./OGImageTemplate";

interface Args {
	title: string;
}

const OGImageHeight = 1080;
const OGImageWidth = 1920;

const readLogo = async () =>
	(await fs.readFile("./src/assets/static/icon_transparent.png")).toString(
		"base64",
	);

const readFont = () =>
	fs.readFile("./src/build/handlers/ogimage/KosugiMaru-Regular.ttf");

let logoPromise: Promise<string> | undefined;
let fontPromise: Promise<Buffer> | undefined;

export const generateOGImageFromBlogPost = async ({
	title,
}: Args): Promise<Buffer> => {
	logoPromise ??= readLogo();
	fontPromise ??= readFont();

	const [logo, font] = await Promise.all([logoPromise, fontPromise]);

	const svgData = await satori(
		<OGImageTemplate
			title={title}
			width={OGImageWidth}
			height={OGImageHeight}
			logo={logo}
		/>,
		{
			width: OGImageWidth,
			height: OGImageHeight,
			fonts: [
				{
					name: "Roboto",
					data: font,
					weight: 800,
					style: "normal",
				},
			],
		},
	);

	const resvg = new Resvg(svgData);
	const pngData = resvg.render();
	const pngBuffer = pngData.asPng();

	return pngBuffer;
};
