import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // 1. Point the missing React Native package to your mock file
      '@react-native-async-storage/async-storage': path.resolve(__dirname, './src/mock-async-storage.js'),
    },
  },
  build: {
    // 2. Disable source maps to stop the hundreds of warnings
    sourcemap: false,
    // (Optional) If you still see annoying warnings during the build process, 
    // you can increase the chunk size limit or ignore specific warnings here.
    rollupOptions: {
      onwarn(warning, warn) {
        if (warning.code === 'MODULE_LEVEL_DIRECTIVE') {
          return;
        }
        warn(warning);
      },
    },
  },
});