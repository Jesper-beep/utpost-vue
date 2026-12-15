<script setup lang="ts">
import { useQuery } from "@urql/vue";
import { computed, ref } from "vue";
import { graphql } from "../gql/index.js";
import { isEditor } from "../lib/roles.js";
import { useAuthStore } from "../stores/authentication.js";
import NoticeBar from "./NoticeBar.vue";

const NotiserDocument = graphql(`
	query Notiser($preview: Boolean) {
		notices(preview: $preview) {
			id
			title
			level
			status
			guideSlug
			body {
				kind
				runs {
					text
					bold
					italic
					href
				}
			}
		}
	}
`);

// Kryssrutan är bara ett sätt att begära utkasten. API:et verifierar själv användarens roll. Förhandsgranskningen hämtas alltid på nytt och aldrig från cachen.

const authStore = useAuthStore();
const showDrafts = ref(false);
const canPreview = computed(() => isEditor(authStore.user));
const preview = computed(() => {
	if (canPreview.value) {
		return showDrafts.value;
	}
	return false;
});
const variables = computed(() => ({ preview: preview.value }));
const requestPolicy = computed(() => {
	if (preview.value) {
		return "network-only";
	}
	return "cache-first";
});

const { data, error } = useQuery({
	query: NotiserDocument,
	requestPolicy,
	variables,
});

const notices = computed(() => {
	if (data.value === undefined) {
		return [];
	}
	return data.value.notices;
});
</script>

<template>
	<NoticeBar :notices="notices" />
	<section v-if="canPreview" class="container notice-preview">
		<label class="notice-preview__label">
			<input v-model="showDrafts" type="checkbox" class="notice-preview__input">
			Visa utkast för notiser
		</label>
		<p v-if="error" class="notice-preview__error" role="alert">
			Kunde inte hämta notiserna: {{ error.message }}
		</p>
	</section>
</template>

<style scoped>
.notice-preview {
	padding-block: 0.75rem;
}

.notice-preview__label {
	display: grid;
	grid-template-columns: auto 1fr;
	align-items: center;
	gap: 0.75rem;
	font-size: 1rem;
	font-weight: 700;
}

.notice-preview__input {
	inline-size: 1.25rem;
	block-size: 1.25rem;
	accent-color: oklch(0.3975 0.0469 161.51);
}
</style>
