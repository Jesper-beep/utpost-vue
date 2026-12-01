// Renderar en komponent med async setup inuti en Suspense, så att testet kan vänta på den.
import { render } from "@testing-library/vue";
import { type Component, defineComponent, h, Suspense } from "vue";

export const renderWithSuspense = (
	component: Component,
	options?: Parameters<typeof render>[1],
): ReturnType<typeof render> => {
	const SuspenseWrapper = defineComponent(() => {
		// `render` i `@testing-library/vue` tar bort VTU:s rotelement direkt efter montering. Om vi inte lägger `Suspense` i en egen div hamnar den asynkrona komponenten i ett element som redan har tagits bort.
		return () =>
			h("div", null, [h(Suspense, null, { default: () => h(component) })]);
	});
	return render(SuspenseWrapper, options);
};
