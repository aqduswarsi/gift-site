import react from '@vitejs/plugin-react'
export default { plugins: [react()], base: './', build: { outDir: '../public/valley', emptyOutDir: true } }
