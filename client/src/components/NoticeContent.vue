<script setup lang="ts">
import { RouterLink } from "vue-router";
import { isDraft, type Notice } from "../lib/notices.js";
import RichText from "./RichText.vue";

interface Props {
	notice: Notice;
	titleId: string;
}

defineProps<Props>();
</script>

<template>
	<div class="notice-content">
		<p :id="titleId" class="notice-content__title">
			{{ notice.title }}
			<span v-if="isDraft(notice)" class="notice-content__status"
				>(utkast)</span
			>
		</p>
		<RouterLink
			v-if="notice.guideSlug"
			class="notice-content__link"
			:to="`/guider/${notice.guideSlug}`"
		>
			Läs mer i guiden
		</RouterLink>
		<RichText :blocks="notice.body" />
	</div>
</template>

<style scoped>
.notice-content {
	display: grid;
	row-gap: 0.375rem;
}

.notice-content__title {
	font-size: 1.25rem;
	font-weight: 700;
}

.notice-content__status {
	font-size: 1rem;
	font-weight: 400;
}

.notice-content__link {
	justify-self: start;
	font-size: 0.875rem;
}

.notice-content__link,
.notice-content :deep(.rich-text__link) {
	color: inherit;
	font-weight: 600;
	text-decoration: none;

	@media (hover: hover) {
		&:hover {
			text-decoration: underline;
			text-underline-offset: 0.25em;
		}
	}
}
</style>
