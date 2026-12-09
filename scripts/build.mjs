import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { caseStudy, contactPage, page, projectCards, projectsPage, redirect, resumePage } from "./templates.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = resolve(root, "dist");
const assets = join(root, "assets");
const content = join(root, "content");
const projectsDir = join(content, "projects");
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const person = readJson(join(content, "resume.json"));

function publicSetting(name, pattern) {
  const value = (process.env[name] ?? "").trim();
  if (value && !pattern.test(value)) throw new Error(`Invalid ${name}. See README.md for the expected format.`);
  return value;
}

const formId = publicSetting("FORMSPREE_FORM_ID", /^[a-zA-Z0-9]+$/);
const analyticsToken = publicSetting("CLOUDFLARE_ANALYTICS_TOKEN", /^[a-zA-Z0-9_-]+$/);
const siteUrl = publicSetting("SITE_URL", /^https:\/\/[^\s"'?#]+$/);
const config = { analyticsToken, siteUrl: siteUrl && siteUrl.replace(/\/*$/, "/") };
const redirects = {
  "spline-to-texture": { route: "path-texture-generator", title: "Path Texture Generator" },
  "services-journey": { route: "basketball-game", title: "WNBA Basketball Game" },
};
const reserved = new Set(["assets", "projects", "resume", "contact", ...Object.keys(redirects)]);
const projects = readdirSync(projectsDir)
  .filter((file) => file.endsWith(".json"))
  .map((file) => ({ ...readJson(join(projectsDir, file)), slug: file.slice(0, -5) }))
  .sort((first, second) => (first.order ?? 100) - (second.order ?? 100) || first.title.localeCompare(second.title));

function checkAsset(file, slug) {
  if (!/^[a-z0-9][a-z0-9._-]*$/i.test(file ?? "") || !existsSync(join(assets, file))) {
    throw new Error(`Missing or invalid local asset "${file}" in ${slug}.`);
  }
}

checkAsset("thomas-tenner-resume.pdf", "resume");

for (const project of projects) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug) || reserved.has(project.slug)) {
    throw new Error(`Invalid or reserved project slug "${project.slug}".`);
  }
  checkAsset(project.cover, project.slug);
  for (const item of [project.heroMedia, ...(project.gallery ?? [])]) {
    checkAsset(item.file, project.slug);
    if (item.file.endsWith(".mp4")) checkAsset(item.poster, project.slug);
    if (!item.alt || !item.caption) throw new Error(`Add a media description and caption in ${project.slug}.`);
  }
  if (project.plugin && !/^https:\/\/www\.fab\.com\/listings\/[a-f0-9-]+$/i.test(project.plugin.fabUrl)) {
    throw new Error(`Add a valid Fab listing URL in ${project.slug}.`);
  }
}

const output = new Map();

function addPage(route, current, title, description, body) {
  output.set(route, page({ route, current, title, description, body, config, person }));
}

const featured = projects.filter((project) => project.featured);
const home = readFileSync(join(root, "templates", "home.html"), "utf8")
  .replace("{{projectCards}}", () => projectCards(featured, "./"));
addPage("", "Home", "Thomas Tenner | Unreal Engine Developer & Gameplay Engineer", person.intro, home);
addPage("projects", "Projects", "Projects | Thomas Tenner", "Unreal Engine gameplay, live experiences, and editor tools by Thomas Tenner.", projectsPage(projects));
addPage("resume", "Résumé", "Résumé | Thomas Tenner", person.intro, resumePage(person));
addPage("contact", "Contact", "Contact | Thomas Tenner", "Contact Thomas Tenner about Unreal Engine gameplay, UI, and editor tooling.", contactPage(person, formId));
for (const project of projects) {
  addPage(project.slug, "", `${project.title} | Thomas Tenner`, project.summary, caseStudy(project));
}
for (const [from, to] of Object.entries(redirects)) {
  // If a project is removed, its legacy route returns visitors to the gallery.
  const available = output.has(to.route);
  output.set(from, redirect(available ? to.route : "projects", available ? to.title : "Projects"));
}

if (lstatSync(dist, { throwIfNoEntry: false })?.isSymbolicLink()) {
  throw new Error("dist must be a regular directory.");
}
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
cpSync(assets, join(dist, "assets"), { recursive: true });
for (const [route, html] of output) {
  const folder = join(dist, route);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "index.html"), html);
}
writeFileSync(join(dist, ".nojekyll"), "");
console.log(`Built ${output.size} pages in dist.`);
