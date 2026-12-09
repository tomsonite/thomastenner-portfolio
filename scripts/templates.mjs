const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escape = (value) => String(value).replace(/[&<>"']/g, (character) => entities[character]);

export function page({ route, current, title, description, body, config, person }) {
  const base = route ? "../" : "./";
  const navigation = [["Home", ""], ["Projects", "projects/"], ["Résumé", "resume/"], ["Contact", "contact/"]]
    .map(([name, path]) => {
      const active = current === name ? ' aria-current="page"' : "";
      return `<a href="${base}${path}"${active}>${name}</a>`;
    }).join("\n        ");
  const canonical = config.siteUrl
    ? `\n  <link rel="canonical" href="${escape(new URL(route ? route + "/" : "", config.siteUrl).href)}">`
    : "";
  const analytics = config.analyticsToken
    ? `\n  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon="${escape(JSON.stringify({ token: config.analyticsToken }))}"></script>`
    : "";
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#121311">
  <meta name="description" content="${escape(description)}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <title>${escape(title)}</title>${canonical}
  <link rel="icon" href="${base}assets/favicon.png" type="image/png">
  <link rel="stylesheet" href="${base}assets/site.css">
  <script src="${base}assets/site.js" defer></script>
</head>
<body>
  <a class="button button-primary skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="shell header-row">
      <a class="wordmark" href="${base}" aria-label="Thomas Tenner, home"><span class="mark" aria-hidden="true">TT</span>Thomas Tenner</a>
      <nav class="site-nav" aria-label="Main navigation">
        ${navigation}
      </nav>
    </div>
  </header>
  <main id="main">
${body}
  </main>
  <footer class="site-footer">
    <div class="shell footer-row">
      <p>© 2026 Thomas Tenner</p>
      <div class="site-nav">
        <a href="mailto:${escape(person.email)}">Email</a>
        <a href="${escape(person.linkedin)}">LinkedIn</a>
      </div>
    </div>
  </footer>${analytics}
</body>
</html>
`;
}

export function projectCards(projects, base, heading = "h3") {
  return `<div class="project-grid" id="project-grid">
${projects.map((project) => {
    const href = `${base}${project.slug}/`;
    const label = project.plugin ? "Explore plugin" : "Read case study";
    return `          <article class="project-card" data-categories="${escape(JSON.stringify(project.categories))}">
            <a class="card-image" href="${href}" tabindex="-1" aria-hidden="true">
              <img src="${base}assets/${escape(project.cover)}" width="1280" height="720" alt="" loading="lazy">
            </a>
            <div class="card-body">
              <p class="meta">${escape(project.categories.join(" · "))}</p>
              <${heading}>${escape(project.title)}</${heading}>
              <p>${escape(project.summary)}</p>
              <a class="text-link" href="${href}" aria-label="${label}: ${escape(project.title)}">${label}</a>
            </div>
          </article>`;
  }).join("\n")}
        </div>`;
}

export function projectsPage(projects) {
  const categories = [...new Set(projects.flatMap((project) => project.categories))].sort();
  const options = categories.map((category) => `<option>${escape(category)}</option>`).join("");
  return `    <header class="shell inner-heading">
      <h1>Projects<span class="accent">.</span></h1>
      <p class="intro">Unreal Engine work for live events and tools I’ve built for other developers.</p>
    </header>
    <section class="shell page-bottom" aria-label="Project case studies">
      <div class="filters" id="project-filters" hidden>
        <label for="project-category">Filter by category</label>
        <select id="project-category" aria-controls="project-grid"><option value="">All projects</option>${options}</select>
        <p id="filter-count" role="status"></p>
      </div>
      ${projectCards(projects, "../", "h2")}
    </section>`;
}

function media({ file, poster, alt, caption }, primary = false) {
  const path = `../assets/${escape(file)}`;
  const content = file.endsWith(".mp4")
    ? `<video controls playsinline preload="none" poster="../assets/${escape(poster)}" width="720" height="405" aria-label="${escape(alt)}">
            <source src="${path}" type="video/mp4">
            <a href="${path}">Download the video</a>
          </video>`
    : `${primary ? "" : `<a href="${path}" data-gallery-image>`}<img src="${path}" width="1280" height="720" alt="${escape(alt)}"${primary ? "" : ' loading="lazy"'}>${primary ? "" : "</a>"}`;
  return `        <figure${primary ? ' class="feature-media"' : ""}>
          ${content}
          <figcaption class="caption">${escape(caption)}</figcaption>
        </figure>`;
}

function steps(items) {
  return `<ol class="steps">
${items.map(({ title, text }) => `            <li><h3>${escape(title)}</h3><p>${escape(text)}</p></li>`).join("\n")}
          </ol>`;
}

function section(title, content, id = "") {
  return `    <section class="section"${id ? ` id="${id}"` : ""}>
      <div class="shell case-content">
        <h2>${escape(title)}</h2>
        <div>${content}</div>
      </div>
    </section>`;
}

export function caseStudy(project) {
  const { plugin, gallery = [] } = project;
  const facts = project.facts.map(({ label, value }) => `        <div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join("\n");
  const breakdown = project.sections.map((item) => {
    const paragraphs = item.paragraphs.map((text) => `<p>${escape(text)}</p>`).join("\n          ");
    return section(item.title, paragraphs + (item.steps ? steps(item.steps) : ""));
  }).join("\n");
  const hasChangelog = Boolean(plugin?.changelog?.length);
  const changelogLink = hasChangelog ? '<a class="button" href="#changelog">Changelog</a>' : "";
  const pluginActions = plugin
    ? `\n      <div class="actions"><a class="button button-primary" href="${escape(plugin.fabUrl)}">View on Fab</a><a class="button" href="#documentation">Documentation</a>${changelogLink}<a class="button" href="#support">Support</a></div>`
    : "";
  const details = plugin ? [
    section("Quick start", steps(plugin.quickStart), "documentation"),
    hasChangelog ? section("Changelog", steps(plugin.changelog) + `<a class="text-link" href="${escape(plugin.fabUrl)}">Check Fab for release details</a>`, "changelog") : "",
    section("Plugin support", `<p>${escape(plugin.support)}</p><p><a class="text-link" href="../contact/">Contact Thomas</a></p>`, "support"),
  ].filter(Boolean).join("\n") : "";
  const gallerySection = gallery.length ? `    <section class="section">
      <div class="shell">
        <div class="section-title"><h2>Project media</h2></div>
        <div class="gallery">
${gallery.map((item) => media(item)).join("\n")}
          <dialog id="gallery-dialog" aria-label="Project screenshot">
            <form method="dialog"><button class="button" autofocus>Close image</button></form>
            <img alt="">
          </dialog>
        </div>
      </div>
    </section>` : "";
  return `    <header class="shell inner-heading">
      <a class="text-link" href="../projects/">All projects</a>
      <p class="kicker">${escape(project.categories.join(" · "))}</p>
      <h1>${escape(project.title)}</h1>
      <p class="intro">${escape(project.lead)}</p>${pluginActions}
    </header>
    <div class="shell case-hero">
      <dl class="facts">
${facts}
      </dl>
${media(project.heroMedia, true)}
    </div>
${breakdown}
${gallerySection}
${details}`;
}

export function resumePage(person) {
  const skills = person.technologies.map((name) => `<li>${escape(name)}</li>`).join("");
  const roles = person.experience.map(({ dates, employer, role, location, description }) => `        <li class="resume-item">
          <p class="meta">${escape(dates)}</p>
          <div>
            <h3>${escape(employer)}</h3>
            <p class="resume-meta">${escape(role)} · ${escape(location)}</p>
            <p class="resume-description">${escape(description)}</p>
          </div>
        </li>`).join("\n");
  return `    <header class="shell inner-heading">
      <h1><span class="screen-only">Résumé<span class="accent">.</span></span><span class="print-only">${escape(person.name)}</span></h1>
      <p class="intro">${escape(person.role)} · ${escape(person.location)}</p>
      <p class="print-only resume-contacts">${escape(person.email)} · thomastenner.net · ${escape(person.phone)}</p>
      <div class="actions">
        <a class="button button-primary" href="../assets/thomas-tenner-resume.pdf" download>Download résumé (PDF)</a>
        <button type="button" class="button" data-print hidden>Print résumé</button>
      </div>
    </header>
    <section class="shell page-bottom" aria-labelledby="experience-title">
      <div class="section-title"><h2 id="experience-title">Development experience</h2></div>
      <ul class="skills" aria-label="Core technologies">${skills}</ul>
      <ol class="resume-list">
${roles}
      </ol>
    </section>`;
}

export function contactPage(person, formId) {
  const email = escape(person.email);
  const form = formId ? `      <form class="contact-panel contact-form" method="post" action="https://formspree.io/f/${formId}" data-contact-form>
        <h2>Send a message</h2>
        <label for="name">Name</label><input id="name" name="name" autocomplete="name" required maxlength="120">
        <label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="254">
        <label for="subject">Subject</label><input id="subject" name="subject" required maxlength="160">
        <label for="message">Message</label><textarea id="message" name="message" rows="6" required maxlength="5000"></textarea>
        <div class="actions"><button class="button button-primary" type="submit">Send message</button></div>
        <p class="contact-status" data-form-status role="status"></p>
      </form>` : "";
  return `    <header class="shell inner-heading">
      <h1>Contact<span class="accent">.</span></h1>
      <p class="intro">Get in touch about Unreal Engine gameplay, tools, or UI work.</p>
    </header>
    <section class="shell page-bottom contact-grid" aria-label="Contact information">
${form}
      <div class="contact-panel">
        <p class="meta">Email</p>
        <h2><a class="text-link" href="mailto:${email}">${email}</a></h2>
        <div class="actions">
          <a class="button button-primary" href="mailto:${email}">Send an email</a>
          <button class="button" data-copy-email="${email}" type="button" hidden>Copy email address</button>
        </div>
        <p id="contact-status" class="contact-status" role="status"></p>
        <dl class="contact-details">
          <div><dt>Phone</dt><dd><a class="text-link" href="tel:${escape(person.phone.replace(/[^+\d]/g, ""))}">${escape(person.phone)}</a></dd></div>
          <div><dt>LinkedIn</dt><dd><a class="text-link" href="${escape(person.linkedin)}">Thomas Tenner</a></dd></div>
        </dl>
      </div>
    </section>`;
}

export function redirect(destination, title) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <meta http-equiv="refresh" content="0;url=../${destination}/">
  <title>${escape(title)} | Thomas Tenner</title>
</head>
<body><p>This page has moved to <a href="../${destination}/">${escape(title)}</a>.</p></body>
</html>
`;
}
