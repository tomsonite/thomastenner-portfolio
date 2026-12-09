# Thomas Tenner portfolio

## Product requirements

- Maintain a professional game development portfolio for Thomas Tenner with a modern game studio aesthetic and responsive desktop and mobile layouts.
- Preserve the filterable project gallery, standalone project showcases, project screenshots and videos, technical breakdowns, experience timeline, downloadable résumé, and contact page.
- Give published Unreal Engine plugins dedicated pages with documentation, support information, and Fab listing links. Show changelogs when supplied for a project. Keep the Path Texture Generator page free of changelog entries, and preserve the old Spline to Texture route as a redirect.
- Use verified project details and media from Thomas. Keep compatibility claims and changelog entries grounded in release information.

## Architecture and hosting

- Keep the source, portfolio content, and deployable media in a repository Thomas controls. Keep domain registration and DNS under his control.
- Build with Node 22 and the standard library. Publish static HTML, CSS, JavaScript, and local media to `dist/` with `node scripts/build.mjs`.
- Use GitHub Pages and the GitHub Actions workflow as the primary deployment, with the custom domain and HTTPS configured in GitHub Pages settings. Support Cloudflare Pages with the same command and output. Use portable relative links and avoid provider-specific runtime code.
- Eliminate Wix runtime dependencies, including asset hosting and forms. Keep recurring costs low and avoid extra dependencies and proprietary services.
- Configure Formspree for message delivery and Cloudflare Web Analytics for visitor tracking with optional public build settings. Retain email contact when Formspree is unavailable. Use one analytics beacon per page.

## Content and ongoing changes

- Store each project in its own JSON file in `content/projects/`. Keep data out of templates and generate cards and project pages from the same records. Source résumé content from `content/resume.json` and refresh the downloadable PDF when it changes.
- Store media and fonts in `assets/`. Keep original project attribution and font license notices. Prefer optimized local images and videos with descriptive alternatives.
- Keep project JSON compatible with a future Decap CMS folder collection. Keep runtime logic independent of a future Supabase integration. Add CMS, authentication, or storage only when requested.
- Verify a clean build, new or changed links and assets, and affected desktop/mobile interactions before delivery. Keep domain cutover separate from source changes and preserve existing domain mail records.
