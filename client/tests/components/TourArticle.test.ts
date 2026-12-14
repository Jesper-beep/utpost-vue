import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, screen } from "@testing-library/vue";
import { useQuery } from "@urql/vue";
import { createPinia, type Pinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, ref } from "vue";
import TourArticle from "../../src/components/TourArticle.vue";
import { setToken } from "../../src/lib/token.js";
import { useAuthStore } from "../../src/stores/authentication.js";
import { renderWithSuspense } from "../helpers/render-with-suspense.js";

vi.mock("vue-router", async (importOriginal) => ({
	...(await importOriginal<typeof import("vue-router")>()),
	useRoute: () => ({ params: { id: "7" } }),
}));
vi.mock("@urql/vue", () => ({ useQuery: vi.fn() }));
const mockedUseQuery = vi.mocked(useQuery);
const executeQuery = vi.fn();

const OWNER_ID = 1;
const OTHER_USER_ID = 2;

interface PhotoData {
	filename: string;
	height: number;
	id: string;
	width: number;
}

interface LogPointData {
	elevationM: number;
	heartRate: number;
	recordedAt: string;
}

const photo = (id: number): PhotoData => ({
	filename: `nyckel${id}`,
	height: 1080,
	id: String(id),
	width: 1920,
});

const logPoint = (elevationM: number): LogPointData => ({
	elevationM,
	heartRate: 120,
	recordedAt: "2026-11-01T10:00:00.000Z",
});

const tour = (photos: PhotoData[], logs: LogPointData[] | null = []) => ({
	distanceM: 8400,
	id: "7",
	logs,
	notes: null,
	photos,
	title: "Morgontur",
	user: { id: String(OWNER_ID) },
});

const answer = (data: unknown, error?: Error) =>
	Object.assign(
		{
			data: ref(data),
			error: ref(error),
			fetching: ref(false),
		} as ReturnType<typeof useQuery>,
		{ executeQuery },
	);

const uploadedPhoto = photo(3);

const PhotoUploaderStub = defineComponent(
	(_props, { emit }) => {
		return () =>
			h(
				"button",
				{ onClick: () => emit("uploaded", uploadedPhoto), type: "button" },
				"Ladda upp",
			);
	},
	{ emits: ["uploaded"] },
);

let pinia: Pinia;

const renderArticle = (data: unknown, error?: Error) => {
	mockedUseQuery.mockReturnValue(answer(data, error));
	return renderWithSuspense(TourArticle, {
		global: {
			plugins: [pinia],
			stubs: {
				PhotoUploader: PhotoUploaderStub,
				RouterLink: { template: "<a><slot /></a>" },
			},
		},
	});
};

const logIn = (userId: number) => {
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
		renderArticle({ tour: tour([photo(1), photo(2)]) });

		expect(await screen.findAllByRole("img")).toHaveLength(2);
		expect(mockedUseQuery).toHaveBeenCalledWith(
			expect.objectContaining({ variables: { id: "7" } }),
		);
		expect(screen.getByAltText("Bild 1 från Morgontur")).toBeInTheDocument();
		expect(screen.getByAltText("Bild 2 från Morgontur")).toBeInTheDocument();
	});

	it("säger till när turen saknar bilder", async () => {
		renderArticle({ tour: tour([]) });

		expect(
			await screen.findByText("Turen har inga bilder än."),
		).toBeInTheDocument();
	});

	it("visar uppladdningen för turens ägare", async () => {
		logIn(OWNER_ID);
		renderArticle({ tour: tour([]) });

		expect(
			await screen.findByRole("button", { name: "Ladda upp" }),
		).toBeInTheDocument();
	});

	it("visar inte uppladdningen för någon annan än ägaren", async () => {
		logIn(OTHER_USER_ID);
		renderArticle({ tour: tour([]) });

		await screen.findByText("Morgontur");
		expect(
			screen.queryByRole("button", { name: "Ladda upp" }),
		).not.toBeInTheDocument();
	});

	it("visar inte uppladdningen när man inte är inloggad", async () => {
		renderArticle({ tour: tour([], null) });

		await screen.findByText("Morgontur");
		expect(
			screen.queryByRole("button", { name: "Ladda upp" }),
		).not.toBeInTheDocument();
	});

	it("hämtar turen på nytt från API:et efter en uppladdning", async () => {
		logIn(OWNER_ID);
		renderArticle({ tour: tour([photo(1), photo(2)]) });

		await fireEvent.click(
			await screen.findByRole("button", { name: "Ladda upp" }),
		);

		expect(executeQuery).toHaveBeenCalledWith({
			requestPolicy: "network-only",
		});
	});

	it("visar mätpunkterna, antalet och höjdmeterna för den som är inloggad", async () => {
		logIn(OTHER_USER_ID);
		renderArticle({ tour: tour([], [logPoint(100), logPoint(150)]) });

		expect(await screen.findByRole("table")).toBeInTheDocument();
		expect(screen.getByText(/2 mätpunkter/)).toBeInTheDocument();
		expect(screen.getByText(/50 höjdmeter/)).toBeInTheDocument();
	});

	it("ber den som inte är inloggad att skapa ett konto i stället för att visa mätpunkterna", async () => {
		renderArticle({ tour: tour([], null) });

		expect(
			await screen.findByText(/Du behöver vara medlem för att se mätpunkterna/),
		).toBeInTheDocument();
		expect(screen.getByText("Skapa ett konto")).toBeInTheDocument();
		expect(screen.getByText(/8.4 km/)).toBeInTheDocument();
		expect(screen.queryByRole("table")).not.toBeInTheDocument();
		expect(screen.queryByText(/höjdmeter/)).not.toBeInTheDocument();
	});

	it("säger till när turen inte finns", async () => {
		renderArticle({ tour: null });

		expect(await screen.findByText("Turen finns inte.")).toBeInTheDocument();
	});

	it("visar felet när turen inte kan hämtas", async () => {
		renderArticle(undefined, new Error("Nätverksfel"));

		expect(await screen.findByText(/Nätverksfel/)).toHaveAttribute(
			"aria-live",
			"assertive",
		);
	});
});
