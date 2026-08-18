import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// A static portfolio hub. Each tool lives in its own repo and subdomain; this
// site only links out to them, so there is no dev-server middleware or API here.
export default defineConfig({
  plugins: [svelte()],
});
