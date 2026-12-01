import "@testing-library/jest-dom/vitest";
import { screen } from "@testing-library/vue";
import { useQuery } from "@urql/vue";
import { createPinia, type Pinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ref } from "vue";
import ProfileArticle from "../../src/components/ProfileArticle.vue";
import { setToken } from "../../src/lib/token.js";
import { useAuthStore } from "../../src/stores/authentication.js";
import { renderWithSuspense } from "../helpers/render-with-suspense.js";

vi.mock("@urql/vue", () => ({ useQuery: vi.fn() }));
const mockedUseQuery = vi.mocked(useQuery);

const svar = (data: unknown, error?: Error) =>
	({
		data: ref(data),
		error: ref(error),
		fetching: ref(false),
	}) as ReturnType<typeof useQuery>;

let pinia: Pinia;

const renderArticle = () =>
	renderWithSuspense(ProfileArticle, {
		global: {
			plugins: [pinia],
			stubs: { RouterLink: { template: "<a><slot /></a>" } },
		},
	});

const loggaIn = () => {
	setToken("test-token");
	useAuthStore().user = {
		createdAt: "",
		displayName: "mieke",
		email: "mieke_schmidt@deutchnet.com",
		firstName: "Mieke",
		id: 1,
		lastName: "Schmidt",
		role: "member",
	};
};

describe("ProfileArticle", () => {
	beforeEach(() => {
		pinia = createPinia();
		setActivePinia(pinia);
		setToken(null);
	});

	it("säger till när man inte är inloggad", async () => {
		mockedUseQuery.mockReturnValue(svar({ tours: [] }));
		renderArticle();

		expect(await screen.findByText("Du är inte inloggad.")).toBeInTheDocument();
	});

	it("visar bara den inloggades egna turer", async () => {
		loggaIn();
		mockedUseQuery.mockReturnValue(
			svar({
				tours: [
					{ distanceM: 8400, id: "7", title: "Kvällstur", user: { id: "1" } },
					{
						distanceM: 5000,
						id: "8",
						title: "Någon annans",
						user: { id: "2" },
					},
				],
			}),
		);
		renderArticle();

		expect(await screen.findByText("Mieke Schmidt")).toBeInTheDocument();
		expect(screen.getByText("Mina turer (1)")).toBeInTheDocument();
		expect(screen.getByText("Kvällstur")).toBeInTheDocument();
		expect(screen.queryByText("Någon annans")).not.toBeInTheDocument();
	});

	it("visar felet när turerna inte kan hämtas", async () => {
		loggaIn();
		mockedUseQuery.mockReturnValue(svar(undefined, new Error("Nätverksfel")));
		renderArticle();

		expect(await screen.findByText(/Nätverksfel/)).toHaveAttribute(
			"aria-live",
			"assertive",
		);
	});
});
