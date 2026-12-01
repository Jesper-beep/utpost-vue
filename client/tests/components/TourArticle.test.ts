import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, screen } from "@testing-library/vue";
import type { Photo, TourDetail } from "@utpost/shared";
import { createPinia, type Pinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h } from "vue";
import TourArticle from "../../src/components/TourArticle.vue";
import { setToken } from "../../src/lib/token.js";
import { useAuthStore } from "../../src/stores/authentication.js";
import { bigFetch } from "../../src/utils/bigFetch.js";
import { renderWithSuspense } from "../helpers/render-with-suspense.js";

vi.mock("vue-router", async (importOriginal) => ({
	...(await importOriginal<typeof import("vue-router")>()),
	useRoute: () => ({ params: { id: "7" } }),
}));
vi.mock("../../src/utils/bigFetch.js", () => ({ bigFetch: vi.fn() }));
const mockedBigFetch = vi.mocked(bigFetch);

const OWNER_ID = 1;
const OTHER_USER_ID = 2;

const foto = (id: number): Photo => ({
	createdAt: "2026-11-09T10:00:00.000Z",
	filename: `nyckel${id}`,
	height: 1080,
	id,
	tourId: 7,
	width: 1920,
});

const tur = (photos: Photo[]): TourDetail => ({
	distanceM: 8400,
	guideId: null,
	id: 7,
	logs: [],
	notes: null,
	photos,
	startedAt: "2026-11-01T10:00:00.000Z",
	title: "Morgontur",
	userId: OWNER_ID,
});

const uppladdadFoto = foto(3);

const PhotoUploaderStub = defineComponent(
	(_props, { emit }) => {
		return () =>
			h(
				"button",
				{ onClick: () => emit("uploaded", uppladdadFoto), type: "button" },
				"Ladda upp",
			);
	},
	{ emits: ["uploaded"] },
);

let pinia: Pinia;

const renderArticle = (photos: Photo[]) => {
	mockedBigFetch.mockResolvedValue({ data: tur(photos), loading: false });
	return renderWithSuspense(TourArticle, {
		global: {
			plugins: [pinia],
			stubs: { PhotoUploader: PhotoUploaderStub },
		},
	});
};

const loggaIn = (userId: number) => {
	setToken("test-token");
	useAuthStore().user = {
		createdAt: "",
		displayName: "anna",
		email: "anna@example.com",
		firstName: "Anna",
		id: userId,
		lastName: "Berg",
		role: "member",
	};
};

describe("TourArticle", () => {
	beforeEach(() => {
		pinia = createPinia();
		setActivePinia(pinia);
		setToken(null);
		vi.resetAllMocks();
	});

	afterEach(() => {
		cleanup();
	});

	it("visar turens bilder", async () => {
		renderArticle([foto(1), foto(2)]);

		expect(await screen.findAllByRole("img")).toHaveLength(2);
		expect(mockedBigFetch).toHaveBeenCalledWith("/api/tours", { id: "7" });
		expect(screen.getByAltText("Bild 1 från Morgontur")).toBeInTheDocument();
		expect(screen.getByAltText("Bild 2 från Morgontur")).toBeInTheDocument();
	});

	it("säger till när turen saknar bilder", async () => {
		renderArticle([]);

		expect(
			await screen.findByText("Turen har inga bilder än."),
		).toBeInTheDocument();
	});

	it("visar uppladdningen för turens ägare", async () => {
		loggaIn(OWNER_ID);
		renderArticle([]);

		expect(
			await screen.findByRole("button", { name: "Ladda upp" }),
		).toBeInTheDocument();
	});

	it("visar inte uppladdningen för någon annan än ägaren", async () => {
		loggaIn(OTHER_USER_ID);
		renderArticle([]);

		await screen.findByText("Morgontur");
		expect(
			screen.queryByRole("button", { name: "Ladda upp" }),
		).not.toBeInTheDocument();
	});

	it("visar inte uppladdningen när man inte är inloggad", async () => {
		renderArticle([]);

		await screen.findByText("Morgontur");
		expect(
			screen.queryByRole("button", { name: "Ladda upp" }),
		).not.toBeInTheDocument();
	});

	it("lägger till den uppladdade bilden bland bilderna", async () => {
		loggaIn(OWNER_ID);
		renderArticle([foto(1), foto(2)]);

		await fireEvent.click(
			await screen.findByRole("button", { name: "Ladda upp" }),
		);

		expect(await screen.findAllByRole("img")).toHaveLength(3);
		expect(screen.getByAltText("Bild 3 från Morgontur")).toBeInTheDocument();
	});
});
