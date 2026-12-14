<script setup lang="ts">
import { useQuery } from "@urql/vue";
import { computed, useId } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { graphql } from "../gql/index.js";
import { distanceKm, elevationGain } from "../lib/tours.js";
import { useAuthStore } from "../stores/authentication.js";
import PhotoGallery from "./PhotoGallery.vue";
import PhotoUploader from "./PhotoUploader.vue";

const TourDetailDocument = graphql(`
	query TourDetail($id: ID!) {
		tour(id: $id) {
			id
			title
			distanceM
			notes
			user {
				id
			}
			photos {
				id
				filename
				width
				height
			}
			logs {
				recordedAt
				elevationM
				heartRate
			}
		}
	}
`);

const route = useRoute();
const authStore = useAuthStore();
const captionId = useId();

const { data, error, executeQuery } = await useQuery({
	query: TourDetailDocument,
	requestPolicy: "network-only",
	variables: { id: String(route.params["id"]) },
});

const tour = computed(() => data.value?.tour);

if (tour.value?.title) {
	document.title = `${tour.value.title} - Utpost`;
}

const distance = computed(() => distanceKm(tour.value));

const climb = computed(() => {
	if (tour.value?.logs) {
		return elevationGain(tour.value.logs);
	} else {
		return 0;
	}
});

const isOwner = computed(() => {
	if (!authStore.isLoggedIn || !tour.value) {
		return false;
	} else {
		return String(tour.value.user.id) === String(authStore.user?.id);
	}
});

const refetchTour = () => {
	executeQuery({ requestPolicy: "network-only" });
};
</script>

<template>
	<p v-if="error" class="tour-article__message" aria-live="assertive">
		Kunde inte hämta turen: {{ error.message }}
	</p>
	<p v-else-if="!tour" class="tour-article__message">Turen finns inte.</p>
	<div v-else class="tour-article">
		<h1>{{ tour.title }}</h1>
		<p class="tour-article__meta">
			{{ distance }} km
			<template v-if="tour.logs">
				- {{ tour.logs.length }} mätpunkter - {{ climb }} höjdmeter
			</template>
		</p>
		<p v-if="tour.notes">{{ tour.notes }}</p>
		<h2 class="tour-article__subheading">Bilder</h2>
		<PhotoGallery :photos="tour.photos" :tour-title="tour.title" />
		<PhotoUploader
			v-if="isOwner"
			:tour-id="Number(tour.id)"
			@uploaded="refetchTour"
		/>
		<h2 class="tour-article__subheading">Mätpunkter</h2>
		<section
			v-if="tour.logs"
			class="tour-article__logs"
			:aria-labelledby="captionId"
			tabindex="0"
		>
			<table class="tour-article__table">
				<caption :id="captionId" class="visually-hidden">
					Lista över mätpunkter
				</caption>
				<thead>
					<tr>
						<th class="tour-article__heading" scope="col">Nr</th>
						<th class="tour-article__heading" scope="col">Tid</th>
						<th class="tour-article__heading" scope="col">Höjd (m)</th>
						<th class="tour-article__heading" scope="col">Puls (slag/min)</th>
					</tr>
				</thead>
				<tbody>
					<tr
						v-for="(logPoint, index) in tour.logs"
						:key="index"
						class="tour-article__row"
					>
						<td class="tour-article__cell">{{ index + 1 }}</td>
						<td class="tour-article__cell">
							{{ new Date(logPoint.recordedAt).toLocaleTimeString("sv-SE") }}
						</td>
						<td class="tour-article__cell">{{ logPoint.elevationM }}</td>
						<td class="tour-article__cell">{{ logPoint.heartRate }}</td>
					</tr>
				</tbody>
			</table>
		</section>
		<p v-else class="tour-article__notice">
			Du behöver vara medlem för att se mätpunkterna.
			<RouterLink class="tour-article__link" to="/skapa-konto"
				>Skapa ett konto</RouterLink
			>.
		</p>
	</div>
</template>

<style scoped>
.tour-article {
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	align-content: start;
	row-gap: 1rem;
	padding: 2rem;
	background-color: oklch(1 0 0);
	border-radius: 1rem;
}

.tour-article__meta {
	font-size: 0.875rem;
	color: oklch(0.5521 0.0151 159.59);
}

.tour-article__link {
	color: oklch(0.4794 0.078 161.08);
}

.tour-article__logs {
	overflow-x: auto;
	border-radius: 0.5rem;
}

.tour-article__table {
	inline-size: 100%;
	border-collapse: collapse;
	color: oklch(0.3867 0 89.88);
	font-size: 0.875rem;
	white-space: nowrap;
}

.tour-article__heading {
	padding-block: 0.5rem;
	padding-inline: 1rem;
	background-color: oklch(0.9187 0.0166 91.56);
	border-block-end: 1px solid oklch(0.9491 0 0);
	text-align: start;
}

.tour-article__cell {
	padding-block: 0.5rem;
	padding-inline: 1rem;
	border-block-end: 1px solid oklch(0.9491 0 0);
}

.tour-article__row:nth-child(even) .tour-article__cell {
	background-color: oklch(0.9843 0.004 106.47);
}
</style>
