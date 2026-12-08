<script setup lang="ts">
import {
	computed,
	type FunctionalComponent,
	h,
	nextTick,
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
	const children: VNode[] = [
		h("p", { class: "notice-bar__title" }, notice.title),
		h(RichText, { blocks: notice.body }),
	];

	if (notice.guideSlug) {
		children.push(
			h("p", { class: "notice-bar__more" }, [
				h(
					RouterLink,
					{ class: "notice-bar__link", to: `/guider/${notice.guideSlug}` },
					() => "Läs mer i guiden",
				),
			]),
		);
	}

	return h("div", { class: "notice-bar__content" }, children);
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
const userStopped = ref(false);
const prefersReducedMotion = ref(false);
const isHovering = ref(false);
const isFocusWithin = ref(false);

const isAdvancing = computed(() => {
	if (!isMounted.value) {
		return false;
	}
	if (userStopped.value || prefersReducedMotion.value) {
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

const stopRotation = async (): Promise<void> => {
	if (userStopped.value) {
		return;
	}
	userStopped.value = true;
	// Utropet hinner bli polite innan innehållet byts.
	await nextTick();
};

const showPrevious = async (): Promise<void> => {
	await stopRotation();
	if (count.value === 0) {
		return;
	}
	index.value = (activeIndex.value - 1 + count.value) % count.value;
};

const showNext = async (): Promise<void> => {
	await stopRotation();
	if (count.value === 0) {
		return;
	}
	index.value = (activeIndex.value + 1) % count.value;
};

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
		<div class="notice-bar__inner">
			<span class="notice-bar__icon" aria-hidden="true">
				<svg
					v-if="currentLevel === 'varning'"
					viewBox="0 0 24 24"
					width="24"
					height="24"
					aria-hidden="true"
					focusable="false"
				>
					<path
						d="M12 3 2 20.5h20L12 3Z"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linejoin="round"
					/>
					<path
						d="M12 9.5v5"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
					/>
					<circle cx="12" cy="17.5" r="1.25" fill="currentColor" />
				</svg>
				<svg
					v-else
					viewBox="0 0 24 24"
					width="24"
					height="24"
					aria-hidden="true"
					focusable="false"
				>
					<circle
						cx="12"
						cy="12"
						r="9.5"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
					/>
					<path
						d="M12 11v6"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
					/>
					<circle cx="12" cy="7.5" r="1.25" fill="currentColor" />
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

			<div v-if="count > 1" class="notice-bar__nav">
				<button
					type="button"
					class="notice-bar__button"
					aria-label="Föregående notis"
					@click="showPrevious"
				>
					<svg
						viewBox="0 0 24 24"
						width="20"
						height="20"
						aria-hidden="true"
						focusable="false"
					>
						<path
							d="m15 5-7 7 7 7"
							fill="none"
							stroke="currentColor"
							stroke-width="2.25"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
					</svg>
				</button>
				<span class="notice-bar__counter"
					>{{ activeIndex + 1 }} / {{ count }}</span
				>
				<button
					type="button"
					class="notice-bar__button"
					aria-label="Nästa notis"
					@click="showNext"
				>
					<svg
						viewBox="0 0 24 24"
						width="20"
						height="20"
						aria-hidden="true"
						focusable="false"
					>
						<path
							d="m9 5 7 7-7 7"
							fill="none"
							stroke="currentColor"
							stroke-width="2.25"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
					</svg>
				</button>
			</div>

			<button
				type="button"
				class="notice-bar__button notice-bar__close"
				:aria-label="`Stäng notisen: ${current.title}`"
				@click="dismissCurrent"
			>
				<svg
					viewBox="0 0 24 24"
					width="20"
					height="20"
					aria-hidden="true"
					focusable="false"
				>
					<path
						d="M6 6l12 12M18 6 6 18"
						fill="none"
						stroke="currentColor"
						stroke-width="2.25"
						stroke-linecap="round"
					/>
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

	position: sticky;
	inset-block-start: 0;
	z-index: 100;
	background: var(--notice-bar-background);
	color: var(--notice-bar-foreground);
	border-block-end: 3px solid var(--notice-bar-accent);
	font-size: 0.9375rem;
	line-height: 1.45;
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
	max-inline-size: 72rem;
	margin-inline: auto;
	padding-block: 0.5rem;

	@media (width >= 48rem) {
		gap: 0.75rem;
		padding-inline: 1rem;
	}

	@media (width < 48rem) {
		gap: 0.5rem;
		padding-inline: 0.75rem;
	}
}

.notice-bar__icon {
	display: inline-flex;
	flex: none;
	color: var(--notice-bar-accent);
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

.notice-bar__nav {
	display: flex;
	flex: none;
	align-items: center;
	gap: 0.25rem;
}

.notice-bar__counter {
	font-size: 0.875rem;
	font-variant-numeric: tabular-nums;

	@media (width >= 48rem) {
		min-inline-size: 2.75rem;
		text-align: center;
	}

	/* Räknaren göms för ögat men läses fortfarande upp av skärmläsare. */
	@media (width < 48rem) {
		position: absolute;
		overflow: hidden;
		inline-size: 1px;
		block-size: 1px;
		clip-path: inset(50%);
		white-space: nowrap;
	}
}

.notice-bar__button {
	display: inline-flex;
	flex: none;
	align-items: center;
	justify-content: center;
	inline-size: 2.5rem;
	block-size: 2.5rem;
	/* Kanten syns i Windows läge med tvingade färger. */
	border: 1px solid transparent;
	border-radius: 0.375rem;
	background: transparent;
	color: inherit;
	cursor: pointer;
}

.notice-bar__button:hover {
	background: var(--notice-bar-hover);
}

.notice-bar__button:focus-visible {
	outline: 3px solid var(--notice-bar-foreground);
	outline-offset: 2px;
}

/* Innehållet ritas av en render-funktion och av RichText, så reglerna behöver :deep. */
.notice-bar__stage :deep(.notice-bar__content > * + *) {
	margin-block-start: 0.25rem;
}

.notice-bar__stage :deep(.notice-bar__title) {
	font-weight: 700;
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
