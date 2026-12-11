import { describe, expect, test } from "vitest";
import { renderMdx } from "./render-mdx";

describe("renderMdx", () => {
	test("renders Markdown", async () => {
		expect(await renderMdx("# Title\n\nSome *text*.")).toBe(
			"<h1>Title</h1>\n<p>Some <em>text</em>.</p>",
		);
	});

	test("renders JSX written in the content", async () => {
		expect(
			await renderMdx(
				'<iframe src="/demo.html" style={{ border: 0 }}></iframe>',
			),
		).toBe('<iframe src="/demo.html" style="border:0"></iframe>');
	});

	test("evaluates an expression in braces, and leaves escaped ones alone", async () => {
		expect(await renderMdx("{1 + 1} and \\{x\\}")).toBe("<p>2 and {x}</p>");
	});

	test("wraps a GFM table so it can scroll on its own", async () => {
		const html = await renderMdx("| a | b |\n| :-: | - |\n| 1 | 2 |");

		expect(html).toMatch(/^<div class="table-container"><table>/);
		expect(html).toContain('<th align="center">a</th>');
	});

	test("lazy-loads images", async () => {
		expect(await renderMdx("![alt](/a.png)")).toBe(
			'<p><img loading="lazy" src="/a.png" alt="alt"/></p>',
		);
	});
});
