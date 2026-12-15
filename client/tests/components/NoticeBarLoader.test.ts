import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/vue";
import { useQuery } from "@urql/vue";
import { createPinia, type Pinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ref } from "vue";
import NoticeBarLoader from "../../src/components/NoticeBarLoader.vue";
import { setToken } from "../../src/lib/token.js";
import { useAuthStore } from "../../src/stores/authentication.js";

vi.mock("@urql/vue", () => ({ useQuery: vi.fn() }));

const mockedUseQuery = vi.mocked(useQuery);

let pinia: Pinia;

const renderLoader = () =>
	render(NoticeBarLoader, {
		global: {
			plugins: [pinia],
			stubs: { RouterLink: { template: "<a><slot /></a>" } },
		},
	});

const logInAs = (role: "editor" | "member") => {
	setToken("test-token");
	useAuthStore().user = {
		createdAt: "",
		displayName: "ny152",
		email: "NNY152@AOL.com",
		firstName: "Joe",
		id: 1,
		lastName: "Fox",
		role,
	};
};

describe("NoticeBarLoader", () => {
	beforeEach(() => {
		pinia = createPinia();
		setActivePinia(pinia);
		setToken(null);
		mockedUseQuery.mockReturnValue({
			data: ref({ notices: [] }),
		} as unknown as ReturnType<typeof useQuery>);
	});

	afterEach(cleanup);

	it("ger en besökare och en medlem ingen kryssruta", () => {
		renderLoader();
		expect(screen.queryByRole("checkbox")).toBeNull();

		cleanup();
		logInAs("member");
		renderLoader();
		expect(screen.queryByRole("checkbox")).toBeNull();
	});

	it("ger en redaktör kryssrutan Förhandsgranska", () => {
		logInAs("editor");
		renderLoader();

		expect(
			screen.getByRole("checkbox", { name: "Visa utkast för notiser" }),
		).toBeInTheDocument();
	});
});
