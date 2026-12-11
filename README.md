# Hemanth A S – 3D Portfolio
Next.js 14, React 18, TypeScript, Tailwind, React Three Fiber + Drei, Lucide.

    npm install && npm run dev      # develop
    npm run typecheck && npm run build

Edit everything in `src/data/profile.ts` (bio, links, skills, projects, resumes). Replace PDFs in `public/resumes/`.
Deploy: push to GitHub, import on Vercel. Optional env: `NEXT_PUBLIC_SITE_URL` (for sitemap/OG), `GITHUB_TOKEN` (server-only, raises rate limit).

Shortcuts: `r` recruiter mode, `t` terminal. Phone is public in the Recruiter view; set `phone: ""` to hide it.

Not yet built: per-project screenshots, postprocessing, Easter eggs. Not visually verified in a browser by the author. Lighthouse not measured.
