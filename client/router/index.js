import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../src/stores/authentication.ts";

export const routes = [
	{
		component: () => import("../src/views/HomeView.vue"),
		meta: {
			description:
				"Utpost samlar guider, turer och bilder från platser i naturen. Hitta nästa utflykt eller dela din egen.",
			title: "Hem",
		},
		name: "Home",
		path: "/",
	},
	{
		component: () => import("../src/views/LoginView.vue"),
		meta: {
			description: "Logga in på Utpost för att se din sida och dina turer.",
			title: "Logga in",
		},
		name: "Logga in",
		path: "/logga-in",
	},
	{
		component: () => import("../src/views/RegisterView.vue"),
		meta: {
			description:
				"Skapa ett konto på Utpost för att spara dina turer och bilder.",
			title: "Skapa konto",
		},
		name: "Skapa konto",
		path: "/skapa-konto",
	},
	{
		component: () => import("../src/views/GuideListView.vue"),
		meta: {
			description:
				"Läs guider om platser i naturen, med region, svårighetsgrad och längd.",
			title: "Guider",
		},
		name: "Guider",
		path: "/guider",
	},
	{
		component: () => import("../src/views/GuideDetailView.vue"),
		meta: {
			description:
				"Läs hela guiden med beskrivning, svårighetsgrad, längd och notiser från redaktionen.",
			title: "Guidedetaljer",
		},
		name: "Guidedetaljer",
		path: "/guider/:slug",
	},
	{
		component: () => import("../src/views/TourListView.vue"),
		meta: {
			description: "Se turer som andra har loggat, med distans och bilder.",
			title: "Turer",
		},
		name: "Turer",
		path: "/turer",
	},
	{
		component: () => import("../src/views/TourDetailView.vue"),
		meta: {
			description: "Se en tur med distans, bilder och anteckningar.",
			title: "Turdetaljer",
		},
		name: "Turdetaljer",
		path: "/turer/:id",
	},
	{
		component: () => import("../src/views/ProfileView.vue"),
		meta: {
			description: "Din sida på Utpost med dina uppgifter och dina turer.",
			requiresAuth: true,
			title: "Min sida",
		},
		name: "Min sida",
		path: "/profil",
	},
	{
		component: () => import("../src/views/NotFoundView.vue"),
		meta: {
			description: "Sidan du söker finns inte på Utpost.",
			title: "Sidan kan inte visas",
		},
		name: "NotFound",
		path: "/:pathMatch(.*)*",
	},
];

const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	routes,
});

// Vakten sparar användaren ett onödigt besök på en sida som kräver inloggning.
// Det riktiga skyddet finns i API:et.
router.beforeEach((to) => {
	if (to.meta.requiresAuth && !useAuthStore().isLoggedIn) {
		return { name: "Logga in", query: { till: to.fullPath } };
	}
});

router.afterEach((to) => {
	if (to.meta.title) {
		document.title = `${to.meta.title} - Utpost`;
	} else {
		document.title = "Utpost";
	}

	const descriptionTag = document.querySelector("meta[name='description']");
	if (descriptionTag && to.meta.description) {
		descriptionTag.setAttribute("content", to.meta.description);
	}
});

export default router;
