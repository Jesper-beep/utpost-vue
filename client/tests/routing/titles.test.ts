import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it } from "vitest";
import router, { routes } from "../../src/router/index.js";

const titles = routes.map((route) => route.meta.title);
const isUnique = (values: unknown[]) => new Set(values).size === values.length;
const toUrl = (path: string) => path.replace(/:\w+(\(.*\))?\*?/g, "x");

describe("pages", () => {
	beforeEach(() => {
		setActivePinia(createPinia());
	});

	it("varje sida har en sidtitel", () => {
		const missing = routes.filter((route) => !route.meta.title);
		expect(missing.map((route) => route.name)).toEqual([]);
	});

	it("varje sidtitel är unik", () => {
		expect(isUnique(titles)).toBe(true);
	});

	it("sidtitlar innehåller varken undefined, null eller onödiga mellanrum", () => {
		const bad = titles.filter((title) =>
			/^\s|\s$|\s{2}|\b(undefined|null)\b/i.test(title),
		);
		expect(bad).toEqual([]);
	});

	it.each(routes.map((route) => toUrl(route.path)))(
		"%s har ändelsen - Utpost",
		async (url) => {
			document.title = "";
			await router.push(url);
			expect(document.title).toMatch(/ - Utpost$/);
		},
	);
});

const descriptions = routes.map((route) => route.meta.description);

describe("sidbeskrivningar", () => {
	beforeEach(() => {
		setActivePinia(createPinia());
		document.head.innerHTML = "<meta name='description' content=''>";
	});

	it("varje sida har en beskrivning", () => {
		const missing = routes.filter((route) => !route.meta.description);
		expect(missing.map((route) => route.name)).toEqual([]);
	});

	it("varje beskrivning är unik", () => {
		expect(isUnique(descriptions)).toBe(true);
	});

	it("beskrivningar innehåller varken undefined, null eller onödiga mellanrum", () => {
		const bad = descriptions.filter((description) =>
			/^\s|\s$|\s{2}|\b(undefined|null)\b/i.test(description),
		);
		expect(bad).toEqual([]);
	});

	it.each(routes.map((route) => toUrl(route.path)))(
		"%s sätter beskrivningen i meta-taggen",
		async (url) => {
			await router.push(url);
			const tag = document.querySelector("meta[name='description']");
			expect(tag?.getAttribute("content")).toBe(
				router.currentRoute.value.meta["description"],
			);
		},
	);
});
