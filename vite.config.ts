import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from "@tailwindcss/vite"
import federation from '@originjs/vite-plugin-federation'

import modules from "./modules"

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    federation({
      name: 'users',
      filename: 'usersEntry.js',
      exposes: {
        './Routes': './src/Routes.tsx'
      },
      remotes: modules,
      shared: [
        'react', 
        'react-dom', 
        'react-router-dom',
        '@reduxjs/toolkit',
        'axios',
        'react-toastify'
      ]
    })
  ],
  build: {
    modulePreload: false,
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
  },
  server: {
    port: 5002,
    strictPort: true,
    watch: {
      usePolling: true
    }
  }
})
