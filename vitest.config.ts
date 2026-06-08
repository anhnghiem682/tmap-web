import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import type { Plugin } from 'vite';

// Plugin to stub out CSS imports from third-party packages in test env
function stubCssImports(): Plugin {
  return {
    name: 'stub-css-imports',
    resolveId(id) {
      if (id.endsWith('.css')) {
        return `\0virtual:stub-css:${id}`
      }
      return undefined
    },
    load(id) {
      if (id.startsWith('\0virtual:stub-css:')) {
        return 'export default undefined'
      }
      return undefined
    },
  }
}

export default defineConfig({
  plugins: [react(), stubCssImports()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    // Inline deps to avoid ESM/CJS issues with CSS imports from packages
    server: {
      deps: {
        inline: ['mapbox-gl'],
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
      '@features': resolve(__dirname, './src/features'),
      '@shared': resolve(__dirname, './src/shared'),
      '@pages': resolve(__dirname, './src/pages'),
      '@design-system': resolve(__dirname, './src/design-system'),
      // Mock mapbox-gl in test environment (no WebGL in jsdom)
      'mapbox-gl': resolve(__dirname, './src/mocks/mapboxgl.ts'),
      // Mock mapbox-gl CSS (not available in jsdom)
      'mapbox-gl/dist/mapbox-gl.css': resolve(__dirname, './src/mocks/empty.css'),
      // Mock authStore to avoid require() CJS issue in api.ts interceptors
      [resolve(__dirname, './src/shared/stores/authStore')]: resolve(__dirname, './src/mocks/authStore.ts'),
      // Mock @stomp/stompjs to prevent WebSocket connections in tests
      '@stomp/stompjs': resolve(__dirname, './src/mocks/stompjs.ts'),
    },
  },
});
