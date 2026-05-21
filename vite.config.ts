import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const repoName = 'accounting_h5'

export default defineConfig({
    plugins: [react()],
    base: process.env.GITHUB_ACTIONS ? `/${repoName}/` : '/',
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'src'),
        },
    },
    server: {
        host: '0.0.0.0',
    },
})
