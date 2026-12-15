<script setup lang="ts">
import { computed, ref } from "vue";
import { isDraft, type Notice } from "../lib/notices.js";
import NoticeContent from "./NoticeContent.vue";

interface Props {
	notices: Notice[];
}

const props = defineProps<Props>();

// Redaktionssystemet skriver nivån på svenska.
const WARNING_LEVEL = "varning";

type NoticeRole = "alert" | "status";

const dismissedIdentifiers = ref(new Set<string>());

const visibleNotices = computed(() =>
	props.notices.filter((notice) => !dismissedIdentifiers.value.has(notice.id)),
);

const isWarning = (notice: Notice): boolean => {
	return notice.level === WARNING_LEVEL;
};

const getRole = (notice: Notice): NoticeRole => {
	if (isWarning(notice)) {
		return "alert";
	}
	return "status";
};

const getTitleId = (notice: Notice): string => {
	return `notice-title-${notice.id}`;
};

const dismiss = (notice: Notice): void => {
	dismissedIdentifiers.value.add(notice.id);
};
</script>

<template>
	<section v-if="visibleNotices.length > 0" class="notice-bar">
		<article
			v-for="notice in visibleNotices"
			:key="notice.id"
			class="notice-bar__notice"
			:class="{ 'notice-bar__notice--draft': isDraft(notice) }"
			:role="getRole(notice)"
			:aria-labelledby="getTitleId(notice)"
		>
			<div class="container notice-bar__inner">
				<svg
					class="notice-bar__level-icon"
					viewBox="0 0 24 24"
					aria-hidden="true"
					focusable="false"
				>
					<circle cx="12" cy="12" r="10" />
					<path v-if="isWarning(notice)" d="M12 8v4M12 16h.01" />
					<path v-else d="M12 16v-4M12 8h.01" />
				</svg>

				<NoticeContent :notice="notice" :title-id="getTitleId(notice)" />

				<button
					type="button"
					class="notice-bar__button"
					:aria-label="`Stäng notisen: ${notice.title}`"
					@click="dismiss(notice)"
				>
					<svg
						class="notice-bar__button-icon"
						viewBox="0 0 24 24"
						aria-hidden="true"
						focusable="false"
					>
						<path d="M18 6 6 18M6 6l12 12" />
					</svg>
				</button>
			</div>
		</article>
	</section>
</template>

<style scoped>
.notice-bar__notice {
	background-color: oklch(0.7507 0.1295 79.85);
}

.notice-bar__notice--draft {
	background-color: color-mix(
		in oklab,
		oklch(0.7507 0.1295 79.85) 45%,
		oklch(1 0 0)
	);
}

.notice-bar__inner {
	display: grid;
	grid-template-columns: auto minmax(0, 1fr) auto;
	align-items: center;
	padding-block: 1rem;

	@media (width >= 48rem) {
		gap: 1.25rem;
	}

	@media (width < 48rem) {
		gap: 0.75rem;
	}
}

.notice-bar__level-icon,
.notice-bar__button-icon {
	inline-size: 2rem;
	block-size: 2rem;
	fill: none;
	stroke: currentColor;
	stroke-width: 2;
	stroke-linecap: round;
	stroke-linejoin: round;
}

.notice-bar__button {
	display: grid;
	place-items: center;
	inline-size: 3rem;
	block-size: 3rem;
	position: relative;
	inset-inline-end: -0.625rem;
	border: none;
	border-radius: 0.5rem;
	background-color: transparent;
	color: inherit;
	cursor: pointer;

	@media (hover: hover) {
		&:hover {
			background-color: oklch(1 0 0 / 10%);
		}
	}

	&:active {
		background-color: oklch(1 0 0 / 18%);
	}
}
</style>
