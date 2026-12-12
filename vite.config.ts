import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// In development the app talks to the live API through this proxy, so code
// only ever uses relative URLs (/v1/...), exactly as it does in production
// where the app and the API share an origin.
const API = 'https://scrabase.weredime.dev';

// The API's paths; everything else is the app.
const proxies = () => ({
	'/v1': { target: API, changeOrigin: true, ws: true, secure: true },
	'/docs': { target: API, changeOrigin: true, secure: true },
	'/openapi.json': { target: API, changeOrigin: true, secure: true }
});

export default defineConfig({
	plugins: [sveltekit()],
	server: {
		proxy: proxies()
	},
	preview: {
		proxy: proxies()
	}
});
