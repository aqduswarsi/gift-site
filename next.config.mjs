// Isolate concurrent dev servers from each other and from production builds.
export default function config(phase) {
  return phase === "phase-development-server"
    ? { distDir: `.next-dev-${process.env.PORT || 3000}` }
    : {};
}
