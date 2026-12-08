<script setup lang="ts">
import {
	computed,
	type FunctionalComponent,
	h,
	onBeforeUnmount,
	onMounted,
	ref,
	type VNode,
	watch,
} from "vue";
import { RouterLink } from "vue-router";
import type { Notice } from "../lib/notices.js";
import RichText from "./RichText.vue";

interface Props {
	notices: Notice[];
}

const props = defineProps<Props>();

const ROTATION_INTERVAL_MILLISECONDS = 8000;

type Level = "info" | "varning";

const getLevel = (notice: Notice): Level => {
	if (notice.level === "varning") {
		return "varning";
	}
	return "info";
};

const NoticeContent: FunctionalComponent<{ notice: Notice }> = ({ notice }) => {
	const heading: VNode[] = [
		h("p", { class: "notice-bar__title" }, notice.title),
	];

	if (notice.guideSlug) {
		heading.push(
			h(
				RouterLink,
				{ class: "notice-bar__link", to: `/guider/${notice.guideSlug}` },
				() => "Läs mer i guiden",
			),
		);
	}

	return h("div", { class: "notice-bar__content" }, [
		h("div", { class: "notice-bar__heading" }, heading),
		h("div", { class: "notice-bar__description" }, [
			h(RichText, { blocks: notice.body }),
		]),
	]);
};
NoticeContent.props = ["notice"];

const rootElement = ref<HTMLElement | null>(null);
const dismissedIdentifiers = ref(new Set<string>());
const index = ref(0);

const visibleNotices = computed(() =>
	props.notices.filter((notice) => !dismissedIdentifiers.value.has(notice.id)),
);
const count = computed(() => visibleNotices.value.length);

const activeIndex = computed(() => {
	if (index.value < count.value) {
		return index.value;
	}
	return 0;
});

const current = computed<Notice | undefined>(
	() => visibleNotices.value[activeIndex.value],
);

const currentIdentifier = computed(() => {
	if (current.value === undefined) {
		return null;
	}
	return current.value.id;
});

const currentLevel = computed<Level>(() => {
	if (current.value === undefined) {
		return "info";
	}
	return getLevel(current.value);
});

const isMounted = ref(false);
const prefersReducedMotion = ref(false);
const isHovering = ref(false);
const isFocusWithin = ref(false);
const isPaused = ref(false);

const isAdvancing = computed(() => {
	if (!isMounted.value || prefersReducedMotion.value || isPaused.value) {
		return false;
	}
	if (isHovering.value || isFocusWithin.value) {
		return false;
	}
	return count.value > 1;
});

// Utropet står på polite när notiserna inte byts, så att en notis som visas efter att användaren stängt en annan blir uppläst.
const ariaLive = computed(() => {
	if (isAdvancing.value) {
		return "off";
	}
	return "polite";
});

let timer: ReturnType<typeof setTimeout> | undefined;

const clearTimer = (): void => {
	if (timer !== undefined) {
		clearTimeout(timer);
		timer = undefined;
	}
};

// Nedräkningen startar om varje gång notisen byts eller pausen ändras.
watch([isAdvancing, currentIdentifier], ([advancing]) => {
	clearTimer();
	if (advancing) {
		timer = setTimeout(() => {
			index.value = (activeIndex.value + 1) % count.value;
		}, ROTATION_INTERVAL_MILLISECONDS);
	}
});

const dismissCurrent = (): void => {
	const notice = current.value;
	if (notice === undefined) {
		return;
	}
	const position = activeIndex.value;
	dismissedIdentifiers.value.add(notice.id);
	// Nästa notis tar samma plats. Efter den sista visas den första.
	if (position < count.value) {
		index.value = position;
	} else {
		index.value = 0;
	}
};

const pauseLabel = computed(() => {
	if (isPaused.value) {
		return "Starta bytet av notiser";
	}
	return "Pausa bytet av notiser";
});

const togglePause = (): void => {
	isPaused.value = !isPaused.value;
};

// Bara musen pausar. En pekskärm skickar ingen leave-händelse förrän användaren trycker någon annanstans.
const onPointerEnter = (event: PointerEvent): void => {
	if (event.pointerType === "mouse") {
		isHovering.value = true;
	}
};

const onPointerLeave = (event: PointerEvent): void => {
	if (event.pointerType === "mouse") {
		isHovering.value = false;
	}
};

const onFocusOut = (event: FocusEvent): void => {
	const next = event.relatedTarget;
	const root = rootElement.value;
	if (next instanceof Node && root !== null && root.contains(next)) {
		return;
	}
	isFocusWithin.value = false;
};

// Om fältet försvinner kommer inga pointerleave- eller focusout-händelser.
watch(
	() => current.value === undefined,
	(isGone) => {
		if (isGone) {
			isHovering.value = false;
			isFocusWithin.value = false;
		}
	},
);

let motionQuery: MediaQueryList | null = null;

const onMotionChange = (event: MediaQueryListEvent): void => {
	prefersReducedMotion.value = event.matches;
};

onMounted(() => {
	motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
	prefersReducedMotion.value = motionQuery.matches;
	motionQuery.addEventListener("change", onMotionChange);
	isMounted.value = true;
});

onBeforeUnmount(() => {
	if (motionQuery !== null) {
		motionQuery.removeEventListener("change", onMotionChange);
	}
	clearTimer();
});
</script>

<template>
	<section
		v-if="current"
		ref="rootElement"
		class="notice-bar"
		:class="`notice-bar--${currentLevel}`"
		aria-label="Notiser från redaktionen"
		@pointerenter="onPointerEnter"
		@pointerleave="onPointerLeave"
		@focusin="isFocusWithin = true"
		@focusout="onFocusOut"
	>
		<div class="container notice-bar__inner">
			<span class="notice-bar__icon">
				<svg
					v-if="currentLevel === 'varning'"
					class="notice-bar__level-icon"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
					focusable="false"
				>
					<circle cx="12" cy="12" r="10" />
					<path d="M12 8v4M12 16h.01" />
				</svg>
				<svg
					v-else
					class="notice-bar__level-icon"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
					focusable="false"
				>
					<circle cx="12" cy="12" r="10" />
					<path d="M12 16v-4M12 8h.01" />
				</svg>
			</span>

			<div class="notice-bar__stage">
				<!-- Osynliga kopior av alla notiser ligger i samma cell och gör fältet lika högt som den högsta notisen. -->
				<div
					v-for="notice in visibleNotices"
					:key="`sizer-${notice.id}`"
					class="notice-bar__sizer"
					aria-hidden="true"
					inert
				>
					<NoticeContent :notice="notice" />
				</div>

				<div class="notice-bar__live" :aria-live="ariaLive">
					<div :key="current.id" class="notice-bar__slide">
						<NoticeContent :notice="current" />
					</div>
				</div>
			</div>

			<button
				v-if="count > 1"
				type="button"
				class="notice-bar__button"
				:aria-label="pauseLabel"
				@click="togglePause"
			>
				<svg
					v-if="isPaused"
					class="notice-bar__button-icon"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
					focusable="false"
				>
					<path
						d="M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z"
					/>
					<circle cx="12" cy="12" r="10" />
				</svg>
				<svg
					v-else
					class="notice-bar__button-icon"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
					focusable="false"
				>
					<circle cx="12" cy="12" r="10" />
					<path d="M10 15V9M14 15V9" />
				</svg>
			</button>

			<button
				type="button"
				class="notice-bar__button notice-bar__close"
				:aria-label="`Stäng notisen: ${current.title}`"
				@click="dismissCurrent"
			>
				<svg
					class="notice-bar__button-icon"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
					focusable="false"
				>
					<path d="M18 6 6 18M6 6l12 12" />
				</svg>
			</button>
		</div>
	</section>
</template>

<style scoped>
.notice-bar {
	--notice-bar-background: #e8f1fb;
	--notice-bar-foreground: #0f2a44;
	--notice-bar-accent: #1f5f99;
	--notice-bar-hover: rgb(15 42 68 / 0.1);

	background: var(--notice-bar-background);
	color: var(--notice-bar-foreground);
	font-size: 1rem;
}

.notice-bar--varning {
	--notice-bar-background: #fff3d1;
	--notice-bar-foreground: #3d2a00;
	--notice-bar-accent: #9a5600;
	--notice-bar-hover: rgb(61 42 0 / 0.1);
}

.notice-bar__inner {
	display: flex;
	align-items: center;

	@media (width >= 48rem) {
		gap: 1.25rem;
		padding-block: 0.5rem;
	}

	@media (width < 48rem) {
		gap: 0.75rem;
		padding-block: 1rem;
	}
}

.notice-bar__icon {
	display: inline-flex;
	flex: none;
	color: var(--notice-bar-accent);
}

.notice-bar__button-icon {
	inline-size: 2rem;
	block-size: 2rem;
}

.notice-bar__level-icon {
	inline-size: 4rem;
	block-size: 4rem;
}

.notice-bar__stage {
	display: grid;
	flex: 1 1 auto;
	min-inline-size: 0;
}

.notice-bar__sizer,
.notice-bar__live {
	grid-area: 1 / 1;
	align-self: center;
}

.notice-bar__sizer {
	visibility: hidden;
	pointer-events: none;
}

.notice-bar__button {
	display: inline-flex;
	flex: none;
	align-items: center;
	justify-content: center;
	inline-size: 3rem;
	block-size: 3rem;

	border: 1px solid transparent;
	border-radius: 0.375rem;
	background: transparent;
	color: inherit;
	cursor: pointer;
}

.notice-bar__close {
	position: relative;
	inset-inline-end: -0.625rem;
}

.notice-bar__button:hover {
	background: var(--notice-bar-hover);
}

.notice-bar__button:focus-visible {
	outline: 3px solid var(--notice-bar-foreground);
	outline-offset: 2px;
}

/* Innehållet ritas av en render-funktion och av RichText, så reglerna behöver :deep. */
.notice-bar__stage :deep(.notice-bar__content) {
	display: grid;
	row-gap: 0.125rem;
}

.notice-bar__stage :deep(.notice-bar__heading) {
	display: flex;
	align-items: baseline;
	gap: 0.25rem 1rem;
	min-inline-size: 0;

	@media (width >= 48rem) {
		flex-wrap: nowrap;
	}

	@media (width < 48rem) {
		flex-wrap: wrap;
	}
}

.notice-bar__stage :deep(.notice-bar__title) {
	min-inline-size: 0;
	font-size: 1.25rem;
	font-weight: 700;
	line-height: 1.25;

	@media (width >= 48rem) {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
}

.notice-bar__stage :deep(.notice-bar__description) {
	display: -webkit-box;
	overflow: hidden;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	line-clamp: 2;
}

.notice-bar__stage :deep(.notice-bar__link) {
	flex: none;
	font-size: 0.875rem;
}

.notice-bar__stage :deep(.notice-bar__link),
.notice-bar__stage :deep(.rich-text__link) {
	color: inherit;
	text-decoration: underline;
	text-underline-offset: 0.15em;
}

.notice-bar__stage :deep(.notice-bar__link:hover),
.notice-bar__stage :deep(.rich-text__link:hover) {
	text-decoration-thickness: 2px;
}

.notice-bar__stage :deep(.notice-bar__link:focus-visible),
.notice-bar__stage :deep(.rich-text__link:focus-visible) {
	outline: 3px solid var(--notice-bar-foreground);
	outline-offset: 2px;
	border-radius: 2px;
}
</style>
