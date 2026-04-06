import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { nodePolyfills } from 'vite-plugin-node-polyfills';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react({
      // Include .js files for JSX transformation
      include: /\.(jsx?|tsx?)$/,
    }),
    nodePolyfills({
      // Enable polyfills for Node.js modules
      include: ['buffer', 'crypto', 'stream', 'util', 'process'],
      globals: {
        Buffer: true,
        global: true,
        process: true,
      },
    }),
  ],
  define: {
    // Fix for libraries that check process.env
    'process.env': {},
    global: 'globalThis',
  },
  resolve: {
    alias: {
      // Polyfills for Node.js core modules
      stream: 'stream-browserify',
      crypto: 'crypto-browserify',
    },
  },
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'build',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          web3: ['ethers', 'viem', 'wagmi'],
          solana: ['@solana/web3.js', '@solana/spl-token'],
        },
      },
    },
  },
  optimizeDeps: {
    include: ['buffer', '@solana/web3.js', 'ethers'],
    esbuildOptions: {
      define: {
        global: 'globalThis',
      },
      loader: {
        '.js': 'jsx',
      },
    },
  },
});
