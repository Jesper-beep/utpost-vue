import "@testing-library/jest-dom/vitest";
import { screen } from "@testing-library/vue";
import { useQuery } from "@urql/vue";
import { createPinia, type Pinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ref } from "vue";
import { setToken } from "../../src/lib/token.js";
import { useAuthStore } from "../../src/stores/authentication.js";
import ProfileView from "../../src/views/ProfileView.vue";
import { renderWithSuspense } from "../helpers/render-with-suspense.js";

vi.mock("@urql/vue", () => ({ useQuery: vi.fn() }));

const mockedUseQuery = vi.mocked(useQuery);

const mockTours = (tours: unknown[]) => {
	mockedUseQuery.mockReturnValue({
		data: ref({ tours }),
		fetching: ref(false),
	} as unknown as ReturnType<typeof useQuery>);
};

let pinia: Pinia;

const renderView = () =>
	renderWithSuspense(ProfileView, {
		global: {
			plugins: [pinia],
			stubs: { RouterLink: { template: "<a><slot /></a>" } },
		},
	});

describe("ProfileView", () => {
	beforeEach(() => {
		pinia = createPinia();
		setActivePinia(pinia);
		setToken(null);
	});

	it("säger till när man inte är inloggad", async () => {
		mockTours([]);

		renderView();

		expect(await screen.findByText("Du är inte inloggad.")).toBeInTheDocument();
	});

	it("visar bara den inloggades egna turer", async () => {
		setToken("test-token");
		useAuthStore().user = {
			createdAt: "",
			displayName: "shopgirl",
			email: "Shopgirl@AOL.com",
			firstName: "Kathleen",
			id: 1,
			lastName: "Kelly",
			role: "member",
		};
		mockTours([
			{ distanceM: 8400, id: "7", title: "Kvällstur", user: { id: "1" } },
			{ distanceM: 5000, id: "8", title: "Någon annans", user: { id: "2" } },
		]);

		renderView();

		expect(await screen.findByText("Kathleen Kelly")).toBeInTheDocument();
		expect(screen.getByText("Mina turer (1)")).toBeInTheDocument();
		expect(screen.getByText("Kvällstur")).toBeInTheDocument();
		expect(screen.queryByText("Någon annans")).not.toBeInTheDocument();
	});
});
