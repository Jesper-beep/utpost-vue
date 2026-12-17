<script setup lang="ts">
import BaseButton from "./BaseButton.vue";
</script>

<template>
	<section class="guide-error">
		<p class="guide-error__message" role="alert">
			Vi kunde inte hämta innehållet. Det kan ha flyttat eller tagits bort,
			eller så är det något fel hos oss just nu.
		</p>
		<BaseButton to="/">Gå till startsidan</BaseButton>
	</section>
</template>

<style scoped>
.guide-error {
	display: grid;
	justify-items: start;
	row-gap: 1rem;
}
</style>
