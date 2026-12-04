import path from "node:path";
import { fileURLToPath } from "node:url";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  // Pin the workspace root so a stray lockfile in a parent folder isn't picked up.
  outputFileTracingRoot: projectRoot,
  turbopack: {
    root: projectRoot,
  },
  experimental: {
    agentUpgrade: "security",
  },
};

// Standalone static pages in public/<name>/index.html. On Hostinger (Apache) a
// folder URL like /doer-to-leader/ serves its index.html automatically, but
// `next dev` does not, so rewrite them in local development only. Static
// export doesn't support rewrites, so they're never added to the build.
const STANDALONE_PAGES = ["doer-to-leader", "ai-cost"];

export default function config(phase) {
  if (phase !== PHASE_DEVELOPMENT_SERVER) return nextConfig;
  return {
    ...nextConfig,
    async rewrites() {
      return STANDALONE_PAGES.map((name) => ({
        source: `/${name}/`,
        destination: `/${name}/index.html`,
      }));
    },
  };
}
