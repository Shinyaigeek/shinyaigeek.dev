import fastifyStatic from "@fastify/static";
import fastify from "fastify";
import { LABS_PUBLIC_DIRECTORY } from "../../tools/build-utility";

export async function buildFastifyServer(): Promise<
	ReturnType<typeof fastify>
> {
	const server = fastify();

	server.register(fastifyStatic, {
		root: LABS_PUBLIC_DIRECTORY,
	});

	return server;
}
