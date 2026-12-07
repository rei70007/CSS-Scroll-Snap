import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-vercel';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			// Der Adapter baut das Projekt so, dass Vercel es hosten kann
			adapter: adapter()
		})
	]
});