import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	kit: {
		// Single-page app: every route is rendered client-side from index.html,
		// which is served as the fallback for any path that isn't the API.
		adapter: adapter({
			pages: 'dist',
			assets: 'dist',
			fallback: 'index.html',
			strict: true
		}),
		paths: {
			relative: false
		},
		alias: {
			$components: 'src/lib/components'
		}
	}
};

export default config;
