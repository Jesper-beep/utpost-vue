<script setup>
import { ref } from "vue";
import { RouterView } from "vue-router";
import MainFooter from "./components/MainFooter.vue";
import MainHeader from "./components/MainHeader.vue";
import NoticeBarLoader from "./components/NoticeBarLoader.vue";
import "./global.css";

const isReady = ref(false);
</script>

<template>
	<NoticeBarLoader />
	<MainHeader />
	<main class="container">
		<RouterView v-slot="{ Component }">
			<Suspense v-if="Component" @resolve="isReady = true">
				<component :is="Component" :key="$route.path" />
			</Suspense>
		</RouterView>
	</main>
	<MainFooter v-if="isReady" />
</template>
