<script setup lang="ts">
import type { GuideSummary } from "@utpost/shared";
import { computed, ref } from "vue";
import { API_URL } from "../config.js";
import { bigFetch } from "../utils/bigFetch.js";
import GuideGrid from "./GuideGrid.vue";

const props = defineProps<{
	search: string;
}>();

const result = await bigFetch<GuideSummary[]>(`${API_URL}/guides`);
const guides = ref<GuideSummary[]>(result.data);

const filteredGuides = computed(() => {
	const term = props.search.toLowerCase();
	return guides.value.filter(
		(guide) =>
			guide.title.toLowerCase().includes(term) ||
			guide.region.toLowerCase().includes(term),
	);
});
</script>

<template>
	<GuideGrid :guides="filteredGuides" />
</template>
