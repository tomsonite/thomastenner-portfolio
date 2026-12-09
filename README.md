# Thomas Tenner portfolio

An Unreal Engine portfolio built with HTML, CSS, and JavaScript. A dependency-free Node script reads the portfolio content and builds an ordinary static directory. The Wix site is the migration source for the biography, work history, and WNBA project media. The current plugin details and images come from [Fab](https://www.fab.com/listings/15b644d3-f72a-4630-b7f5-2d33505b4dd5). The build serves its media and fonts locally.

## Local build

Use Node.js 22 or later.

```sh
node scripts/build.mjs
python -m http.server 8000 --directory dist
```

Open [the local site](http://localhost:8000/). The build recreates `dist/`, which is excluded from Git.

## Updating projects and the résumé

- Each project is one JSON file in `content/projects/`. The filename supplies the URL slug. Set `featured` for homepage placement and `order` for display order. Categories automatically populate the gallery filter. Add or remove projects by adding or removing their files.
- Use the existing records as examples. The `plugin` object adds the Fab link, quick start, and support sections. A nonempty `changelog` adds a section and navigation link. A media item needs a local filename, alt text, and caption. Use MP4 videos with a local poster image. Keep files in `assets/`.
- Update work history in `content/resume.json`. Rebuild, open the résumé page, and print to PDF with browser headers and footers disabled. Save the result as `assets/thomas-tenner-resume.pdf` and rebuild.
- Page markup is in `templates/home.html` and `scripts/templates.mjs`. Styles and browser interactions are in `assets/site.css` and `assets/site.js`.
- The project format can become a Decap CMS folder collection with `extension: json` and `format: json`. The static public pages can coexist with a future Supabase-backed feature or separate application.

## GitHub Pages

Push the source to the owner’s GitHub repository on `main`. A public repository supports Pages on GitHub Free. Set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. Push to `main` or run **Deploy portfolio to GitHub Pages** from the **Actions** tab after enabling Pages. The workflow builds and uploads only `dist/`. [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

After checking the first deployment at its GitHub Pages URL, verify `thomastenner.net` in the owning GitHub account and set it as the custom domain in the repository’s Pages settings. Use the DNS records specified by GitHub for the apex and `www` subdomain. Preserve the existing MX and email-related TXT records. Once the DNS check and certificate finish, enforce HTTPS. With an Actions deployment the Pages setting stores the domain. [Custom domain setup](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) · [HTTPS setup](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)

Confirm both domain variants, the contact form, analytics, and domain-based email before retiring the Wix hosting plan. If Wix also handles registration or DNS, keep those services active until the registration and DNS migration is complete.

## Cloudflare Pages

Use the same Git repository with the **None** framework preset, Node 22, build command `node scripts/build.mjs`, and output directory `dist`. You can also upload the built `dist/` directory directly. Add the domain through the Cloudflare Pages project if switching hosts. [Cloudflare Pages build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [Cloudflare Pages custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)

## Contact and analytics settings

Set these public values as repository variables under **Settings → Secrets and variables → Actions → Variables** on GitHub, or as build variables on Cloudflare Pages. Rebuild after changing them.

| Variable | Value | Behavior without it |
| --- | --- | --- |
| `FORMSPREE_FORM_ID` | ID after `/f/` in the form’s endpoint. Verify the target inbox in Formspree. | Contact shows the direct email address, phone, and LinkedIn. |
| `CLOUDFLARE_ANALYTICS_TOKEN` | The public site token in the Web Analytics dashboard’s manual JavaScript snippet. | The build omits the analytics script. |
| `SITE_URL` | Preferred HTTPS base URL, for example `https://thomastenner.net/` after cutover. | The GitHub workflow uses the configured Pages URL. Other builds omit canonical URL tags. |

Use manual Web Analytics on either host or use Cloudflare Pages injection alone. With native Pages injection, leave the build token empty. [Formspree HTML forms](https://help.formspree.io/articles/building-your-form/building-an-html-form) · [Cloudflare Web Analytics setup](https://developers.cloudflare.com/web-analytics/get-started/)
