<script lang="ts">
export interface TextRun {
	text: string;
	bold: boolean;
	italic: boolean;
	href?: string | null;
}

// kind är paragraph, heading-2, heading-3, bullet-item eller number-item. GraphQL har ingen enum med bindestreck, så typen är string.
export interface Block {
	kind: string;
	runs: TextRun[];
}

export interface Notice {
	id: string;
	title: string;
	level: string;
	status: string;
	guideSlug?: string | null;
	body: Block[];
}
</script>

<script setup lang="ts">
import {
	computed,
	h,
	nextTick,
	onBeforeUnmount,
	onMounted,
	ref,
	watch,
	type FunctionalComponent,
	type VNode,
	type VNodeArrayChildren,
} from 'vue';

const props = defineProps<{
	notices: Notice[];
}>();

/* ------------------------------------------------------------------ */
/* Inställningar                                                        */
/* ------------------------------------------------------------------ */

const ROTATION_INTERVAL_MS = 8000;
const GUIDE_BASE_PATH = '/guider';

type Level = 'info' | 'varning';

function levelOf(notice: Notice): Level {
	return notice.level === 'varning' ? 'varning' : 'info';
}

/* ------------------------------------------------------------------ */
/* Rendering av notisens innehåll                                       */
/* ------------------------------------------------------------------ */

const ALLOWED_SCHEMES = new Set(['http:', 'https:', 'mailto:', 'tel:']);

/**
 * Släpper bara igenom säkra länkar. Relativa adresser är tillåtna, men
 * absoluta adresser måste ha ett godkänt protokoll. Det stoppar
 * till exempel javascript:-länkar.
 */
function safeHref(href?: string | null): string | null {
	if (!href) return null;
	const trimmed = href.trim();
	// Webbläsare ignorerar blanksteg och kontrolltecken i protokollet ("java\tscript:").
	const normalized = trimmed.replace(/[\u0000-\u0020]/g, '');
	const scheme = /^([a-z][a-z0-9+.-]*:)/i.exec(normalized);
	if (scheme && !ALLOWED_SCHEMES.has(scheme[1].toLowerCase())) return null;
	return trimmed;
}

function guideHref(slug: string): string {
	return `${GUIDE_BASE_PATH}/${encodeURIComponent(slug)}`;
}

function renderRun(run: TextRun): string | VNode {
	let node: string | VNode = run.text;
	if (run.italic) node = h('em', node);
	if (run.bold) node = h('strong', node);
	const href = safeHref(run.href);
	if (href) node = h('a', { class: 'notice-bar__link', href }, [node]);
	return node;
}

function renderRuns(runs: TextRun[] | null | undefined): VNodeArrayChildren {
	return (runs ?? []).map(renderRun);
}

type BlockGroup =
	| { type: 'single'; block: Block }
	| { type: 'list'; ordered: boolean; items: Block[] };

/** Slår ihop listpunkter som följer på varandra till en lista. */
function groupBlocks(blocks: Block[]): BlockGroup[] {
	const groups: BlockGroup[] = [];
	for (const block of blocks) {
		const ordered = block.kind === 'number-item';
		if (ordered || block.kind === 'bullet-item') {
			const last = groups[groups.length - 1];
			if (last && last.type === 'list' && last.ordered === ordered) {
				last.items.push(block);
			} else {
				groups.push({ type: 'list', ordered, items: [block] });
			}
		} else {
			groups.push({ type: 'single', block });
		}
	}
	return groups;
}

function renderGroup(group: BlockGroup): VNode {
	if (group.type === 'list') {
		return h(
			group.ordered ? 'ol' : 'ul',
			{ class: 'notice-bar__list' },
			group.items.map((item) => h('li', renderRuns(item.runs))),
		);
	}

	const { block } = group;
	switch (block.kind) {
		// Fältet ligger före sidans h1, så rubriker i notisen blir inte
		// riktiga rubrikelement. Annars hamnar de först i sidans rubrikstruktur.
		case 'heading-2':
			return h('p', { class: 'notice-bar__heading notice-bar__heading--2' }, renderRuns(block.runs));
		case 'heading-3':
			return h('p', { class: 'notice-bar__heading notice-bar__heading--3' }, renderRuns(block.runs));
		default:
			return h('p', { class: 'notice-bar__paragraph' }, renderRuns(block.runs));
	}
}

const NoticeContent: FunctionalComponent<{ notice: Notice }> = ({ notice }) => {
	const children: VNode[] = [h('p', { class: 'notice-bar__title' }, notice.title)];

	for (const group of groupBlocks(notice.body ?? [])) {
		children.push(renderGroup(group));
	}

	if (notice.guideSlug) {
		children.push(
			h('p', { class: 'notice-bar__more' }, [
				h('a', { class: 'notice-bar__link', href: guideHref(notice.guideSlug) }, 'Läs mer i guiden'),
			]),
		);
	}

	return h('div', { class: 'notice-bar__content' }, children);
};
NoticeContent.props = ['notice'];

/* ------------------------------------------------------------------ */
/* Tillstånd                                                            */
/* ------------------------------------------------------------------ */

const rootEl = ref<HTMLElement | null>(null);

const dismissedIds = ref(new Set<string>());
const index = ref(0);

const visibleNotices = computed(() =>
	(props.notices ?? []).filter((notice) => !dismissedIds.value.has(notice.id)),
);
const count = computed(() => visibleNotices.value.length);
const activeIndex = computed(() => (index.value < count.value ? index.value : 0));
const current = computed<Notice | undefined>(() => visibleNotices.value[activeIndex.value]);
const currentLevel = computed<Level>(() => (current.value ? levelOf(current.value) : 'info'));

const isMounted = ref(false);
const userStopped = ref(false);
const prefersReducedMotion = ref(false);
const isHovering = ref(false);
const isFocusWithin = ref(false);

/**
 * Sant medan notiserna faktiskt byts automatiskt. Under paus (mus eller
 * fokus i fältet) byts de inte. Då står utropet på polite, så att en
 * notis som visas efter att användaren stängt en annan blir uppläst.
 */
const isAdvancing = computed(
	() =>
		isMounted.value &&
		!userStopped.value &&
		!prefersReducedMotion.value &&
		count.value > 1 &&
		!isHovering.value &&
		!isFocusWithin.value,
);

const ariaLive = computed(() => (isAdvancing.value ? 'off' : 'polite'));

/* ------------------------------------------------------------------ */
/* Automatiskt byte                                                     */
/* ------------------------------------------------------------------ */

let timer: ReturnType<typeof setTimeout> | undefined;

function clearTimer(): void {
	if (timer !== undefined) {
		clearTimeout(timer);
		timer = undefined;
	}
}

// Startar om nedräkningen varje gång notisen byts eller pausen ändras.
watch([isAdvancing, () => current.value?.id], ([advancing]) => {
	clearTimer();
	if (advancing) {
		timer = setTimeout(() => {
			index.value = (activeIndex.value + 1) % count.value;
		}, ROTATION_INTERVAL_MS);
	}
});

/* ------------------------------------------------------------------ */
/* Användarens åtgärder                                                 */
/* ------------------------------------------------------------------ */

async function stopRotation(): Promise<void> {
	if (userStopped.value) return;
	userStopped.value = true;
	// Låt aria-live hinna bli polite innan innehållet byts.
	await nextTick();
}

async function showPrevious(): Promise<void> {
	await stopRotation();
	if (count.value === 0) return;
	index.value = (activeIndex.value - 1 + count.value) % count.value;
}

async function showNext(): Promise<void> {
	await stopRotation();
	if (count.value === 0) return;
	index.value = (activeIndex.value + 1) % count.value;
}

function dismissCurrent(): void {
	const notice = current.value;
	if (!notice) return;
	const position = activeIndex.value;
	dismissedIds.value.add(notice.id);
	// Nästa notis glider in på samma plats. Efter den sista visas den första.
	index.value = position < count.value ? position : 0;
}

function onFocusOut(event: FocusEvent): void {
	const next = event.relatedTarget as Node | null;
	if (!next || !rootEl.value?.contains(next)) {
		isFocusWithin.value = false;
	}
}

// Om fältet försvinner kommer inga mouseleave- eller focusout-händelser.
watch(
	() => current.value === undefined,
	(gone) => {
		if (gone) {
			isHovering.value = false;
			isFocusWithin.value = false;
		}
	},
);

/* ------------------------------------------------------------------ */
/* Minskad rörelse                                                      */
/* ------------------------------------------------------------------ */

let motionQuery: MediaQueryList | null = null;

function onMotionChange(event: MediaQueryListEvent): void {
	prefersReducedMotion.value = event.matches;
}

onMounted(() => {
	motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
	prefersReducedMotion.value = motionQuery.matches;
	motionQuery.addEventListener('change', onMotionChange);
	isMounted.value = true;
});

onBeforeUnmount(() => {
	motionQuery?.removeEventListener('change', onMotionChange);
	clearTimer();
});
</script>

<template>
	<section
		v-if="current"
		ref="rootEl"
		class="notice-bar"
		:class="`notice-bar--${currentLevel}`"
		aria-label="Notiser från redaktionen"
		@mouseenter="isHovering = true"
		@mouseleave="isHovering = false"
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
					focusable="false"
				>
					<path
						d="M12 3 2 20.5h20L12 3Z"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linejoin="round"
					/>
					<path d="M12 9.5v5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
					<circle cx="12" cy="17.5" r="1.25" fill="currentColor" />
				</svg>
				<svg v-else viewBox="0 0 24 24" width="24" height="24" focusable="false">
					<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2" />
					<path d="M12 11v6" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
					<circle cx="12" cy="7.5" r="1.25" fill="currentColor" />
				</svg>
			</span>

			<div class="notice-bar__stage">
				<!--
					Osynliga kopior av alla notiser i samma rutnätscell. De gör
					fältet lika högt som den högsta notisen, så att sidan inte hoppar.
				-->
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
					<div
						:key="current.id"
						class="notice-bar__slide"
						role="group"
						:aria-label="`Notis ${activeIndex + 1} av ${count}`"
					>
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
					<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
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
				<span class="notice-bar__counter" aria-hidden="true">{{ activeIndex + 1 }} / {{ count }}</span>
				<button
					type="button"
					class="notice-bar__button"
					aria-label="Nästa notis"
					@click="showNext"
				>
					<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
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
				<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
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
	--nb-bg: #e8f1fb;
	--nb-fg: #0f2a44;
	--nb-accent: #1f5f99;
	--nb-hover: rgb(15 42 68 / 0.1);

	position: sticky;
	top: 0;
	z-index: 100;
	background: var(--nb-bg);
	color: var(--nb-fg);
	border-bottom: 3px solid var(--nb-accent);
	font-size: 0.9375rem;
	line-height: 1.45;
}

.notice-bar--varning {
	--nb-bg: #fff3d1;
	--nb-fg: #3d2a00;
	--nb-accent: #9a5600;
	--nb-hover: rgb(61 42 0 / 0.1);
}

.notice-bar__inner {
	display: flex;
	align-items: center;
	gap: 0.75rem;
	max-width: 72rem;
	margin: 0 auto;
	padding: 0.5rem 1rem;
}

.notice-bar__icon {
	flex: none;
	display: inline-flex;
	color: var(--nb-accent);
}

.notice-bar__stage {
	flex: 1 1 auto;
	min-width: 0;
	display: grid;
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
	flex: none;
	display: flex;
	align-items: center;
	gap: 0.25rem;
}

.notice-bar__counter {
	min-width: 2.75rem;
	text-align: center;
	font-variant-numeric: tabular-nums;
	font-size: 0.875rem;
}

.notice-bar__button {
	flex: none;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 2.5rem;
	height: 2.5rem;
	padding: 0;
	border: 1px solid transparent; /* syns i Windows-läget med tvingade färger */
	border-radius: 0.375rem;
	background: transparent;
	color: inherit;
	cursor: pointer;
}

.notice-bar__button:hover {
	background: var(--nb-hover);
}

.notice-bar__button:focus-visible {
	outline: 3px solid var(--nb-fg);
	outline-offset: 2px;
}

/* Innehållet renderas av en render-funktion och behöver :deep. */
.notice-bar__stage :deep(.notice-bar__content > * + *) {
	margin-top: 0.25rem;
}

.notice-bar__stage :deep(.notice-bar__title) {
	margin: 0;
	font-weight: 700;
}

.notice-bar__stage :deep(.notice-bar__paragraph),
.notice-bar__stage :deep(.notice-bar__heading),
.notice-bar__stage :deep(.notice-bar__more) {
	margin-bottom: 0;
}

.notice-bar__stage :deep(.notice-bar__heading) {
	font-weight: 700;
}

.notice-bar__stage :deep(.notice-bar__heading--2) {
	font-size: 1.0625rem;
}

.notice-bar__stage :deep(.notice-bar__list) {
	margin-bottom: 0;
	padding-left: 1.25rem;
}

.notice-bar__stage :deep(.notice-bar__link) {
	color: inherit;
	text-decoration: underline;
	text-underline-offset: 0.15em;
}

.notice-bar__stage :deep(.notice-bar__link:hover) {
	text-decoration-thickness: 2px;
}

.notice-bar__stage :deep(.notice-bar__link:focus-visible) {
	outline: 3px solid var(--nb-fg);
	outline-offset: 2px;
	border-radius: 2px;
}

@media (max-width: 30rem) {
	.notice-bar__inner {
		gap: 0.5rem;
		padding-inline: 0.75rem;
	}

	.notice-bar__counter {
		display: none;
	}
}
</style>
