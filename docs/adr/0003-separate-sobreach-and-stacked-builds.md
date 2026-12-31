# Build SoBreach and Stacked independently

Stacked readers depend on the GitHub Pages address for links and saved preferences. The commercial site shares the brand but needs only two pages and a direct handoff to Cal.com. Keeping a separate Vite root with explicit asset imports lets us leave the guide’s release intact and exclude its film and other material from the commercial output.

The existing Pages job keeps building Stacked into `dist/`. For the separate Cloudflare Pages site, `pnpm build:commercial` produces `commercial/dist/`. Neither build publishes the other.
