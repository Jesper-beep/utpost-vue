<script setup lang="ts">
import { useQuery } from "@urql/vue";
import { computed } from "vue";
import { graphql } from "../gql/index.js";
import NoticeBar from "./NoticeBar.vue";

const NotiserDocument = graphql(`
	query Notiser {
		notices {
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

const { data } = useQuery({ query: NotiserDocument });

const notices = computed(() => {
	if (data.value === undefined) {
		return [];
	}
	return data.value.notices;
});
</script>

<template>
	<NoticeBar :notices="notices" />
</template>
