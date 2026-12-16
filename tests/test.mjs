import { JSDOM } from "jsdom";
import fs from "node:fs";

const root = new URL("../", import.meta.url).pathname;
const html = fs.readFileSync(root + "index.html", "utf8");
const js = fs.readFileSync(root + "script.js", "utf8");
const errors = [];

const dom = new JSDOM(html, {
  url: "http://localhost:8001/",
  runScripts: "dangerously",
  pretendToBeVisual: true,
  beforeParse(window) {
    window.addEventListener("error", (e) => errors.push(String(e.message || e.error)));
    window.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
    window.IntersectionObserver = class {
      constructor(cb) { this.cb = cb; }
      observe(el) { this.cb([{ target: el, isIntersecting: true }], this); }
      unobserve() {}
      disconnect() {}
    };
    window.scrollTo = () => {};
    window.Element.prototype.scrollIntoView = () => {};
    window.HTMLCanvasElement.prototype.getContext = () => ({
      fillStyle: "", font: "", textAlign: "", textBaseline: "", strokeStyle: "", lineWidth: 1,
      shadowColor: "", shadowBlur: 0,
      beginPath() {}, rect() {}, fill() {}, fillText() {}, arc() {},
      moveTo() {}, lineTo() {}, stroke() {}, clearRect() {}, fillRect() {}, setTransform() {},
      createLinearGradient() { return { addColorStop() {} }; },
      createRadialGradient() { return { addColorStop() {} }; },
    });
    window.HTMLCanvasElement.prototype.toDataURL = () => "data:image/png;base64,x";
    if (!window.DOMMatrixReadOnly) window.DOMMatrixReadOnly = class {};
  },
});

const { window } = dom;
const { document } = window;
// inject page script (as if loaded at end of body)
const s = document.createElement("script");
s.textContent = js;
document.body.appendChild(s);

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await wait(300);

const check = (name, cond, extra = "") => console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? " — " + extra : ""}`);

check("no JS errors at init", errors.length === 0, errors.join(" | "));
check("headings split into .swi spans", document.querySelectorAll("h2 .swi").length >= 10,
  `${document.querySelectorAll("h2 .swi").length} words`);
check("split-on applied (IO stub)", document.querySelectorAll("h2.split-on").length === 5,
  `${document.querySelectorAll("h2.split-on").length}/5`);
check("default lang EN (jsdom en-US)", document.documentElement.lang === "en", document.documentElement.lang);
check("odometer --n set", !!document.querySelector(".odo").style.getPropertyValue("--n"));
check("marquee duplicated", document.querySelectorAll("#marqueeGroup .mq-card").length === 8);
check("note marquee duplicated", document.querySelectorAll("#noteTrack span").length === 2);
check("EN button active initially", document.querySelector('[data-set-lang="en"]').classList.contains("active"));

// switch to FR
document.querySelector('[data-set-lang="fr"]').click();
await wait(150);
check("html lang=fr after click", document.documentElement.lang === "fr");
check("FR button active", document.querySelector('[data-set-lang="fr"]').classList.contains("active"));
check("hero FR", document.querySelector("h1").textContent.includes("Transformer vos idées en"));
check("works heading FR (split)", document.querySelectorAll("main h2")[0].textContent.includes("Des projets qui"));
check("services heading FR (split)", document.querySelectorAll("main h2")[2].textContent.includes("Quatre domaines"));
check("heading still split after lang switch", document.querySelectorAll("main h2 .swi").length >= 10);
check("title FR", document.title.includes("Innover"));
check("nav FR", document.body.textContent.includes("Réalisations"));
check("chat placeholder FR", document.getElementById("chatInput").placeholder.includes("Écrivez"));
check("chat quick chip FR", document.querySelector('[data-chat-q="0"]').textContent.includes("Nos services"));

// chat flow
document.getElementById("chatToggle").click();
await wait(1600);
check("chat panel open", document.getElementById("chatPanel").classList.contains("open"));
check("chat greeting FR", document.getElementById("chatMsgs").textContent.includes("Bonjour"));
document.querySelector('[data-chat-q="0"]').click();
await wait(1400);
check("chat answer FR services", document.getElementById("chatMsgs").textContent.includes("quatre domaines"));

// lightbox flow
const card = document.querySelector(".stack-card");
card.click();
await wait(150);
check("lightbox opens on card click", document.getElementById("lightbox").classList.contains("open"));
check("lightbox caption FR title", document.getElementById("lbTitle").textContent.includes("Jokko Reserve"));
check("project imgs are local assets", document.querySelector(".stack-card img").getAttribute("src").includes("assets/projects/"));
document.getElementById("lbNext").click();
await wait(100);
check("lightbox next works", document.getElementById("lightbox").classList.contains("open"));
document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
await wait(100);
check("lightbox closes on Escape", !document.getElementById("lightbox").classList.contains("open"));

// back to EN
document.querySelectorAll('[data-set-lang="en"]')[0].click();
await wait(150);
check("back to EN hero", document.querySelector("h1").textContent.includes("Transforming ideas into"));
check("back to EN heading", document.querySelectorAll("main h2")[0].textContent.includes("Projects that"));
check("no JS errors overall", errors.length === 0, errors.join(" | "));

// theme toggle
check("theme light by default (stub)", document.documentElement.dataset.theme === "light", document.documentElement.dataset.theme);
document.getElementById("themeToggle").click();
await wait(80);
check("theme toggle -> dark", document.documentElement.dataset.theme === "dark");
check("theme persisted localStorage", window.localStorage.getItem("neo-theme") === "dark");
check("theme aria-pressed true", document.getElementById("themeToggle").getAttribute("aria-pressed") === "true");
document.getElementById("themeToggle").click();
await wait(80);
check("theme toggle -> light", document.documentElement.dataset.theme === "light");
check("theme aria-pressed false", document.getElementById("themeToggle").getAttribute("aria-pressed") === "false");

// ── P2 : SEO / accessibilité ──
check("skip link present", !!document.querySelector(".skip-link[href='#top']"));
check("OG image meta", !!document.querySelector('meta[property="og:image"]'));
check("twitter card meta", document.querySelector('meta[name="twitter:card"]')?.getAttribute("content") === "summary_large_image");
const ld = document.querySelector('script[type="application/ld+json"]');
let ldOk = false;
try { ldOk = JSON.parse(ld.textContent)["@type"] === "Organization"; } catch {}
check("JSON-LD Organization parses", ldOk);
check("13 lazy images (projects+studio+services)", document.querySelectorAll('img[loading="lazy"]').length === 13,
  `${document.querySelectorAll('img[loading="lazy"]').length}`);
check("no external Unsplash images left", !html.includes("images.unsplash.com"));
const responsiveImgs = document.querySelectorAll("img[srcset]");
check("5 responsive images (studio+4 services)", responsiveImgs.length === 5, `${responsiveImgs.length}`);
const srcsetFilesOk = Array.from(responsiveImgs).every((img) =>
  img.getAttribute("srcset").split(",").map((s) => s.trim().split(" ")[0])
    .every((p) => fs.existsSync(root + p)) && img.hasAttribute("sizes"));
check("all srcset files exist on disk + sizes attr", srcsetFilesOk);

// ── Responsive overhaul (retours utilisateurs, 15/12) ──
const css = fs.readFileSync(root + "styles.css", "utf8");
check("responsive: logo-word masqué ≤430px (header tient en 320px)", css.includes(".logo-word{display:none}"));
check("responsive: showreel sans min-height forcée ≤640px (400px)", css.includes(".showreel{min-height:0;aspect-ratio:4/3}"));
check("responsive: accordéon services dé-clipé mobile", css.includes(".service.open .service-body{max-height:1150px}"));
check("responsive: menu mobile scrollable", css.includes("overflow-y:auto}"));
check("responsive: affiches projets en contain ≤880px", css.includes(".stack-card>img{object-fit:contain}"));
check("noscript sphere fallback img (source HTML; jsdom+scripts ne parse pas <noscript>)", html.includes('class="sr-fallback"'));

// lightbox focus trap + return focus
const card2 = document.querySelector(".stack-card");
card2.click();
await wait(120);
check("lightbox focuses close btn on open", document.activeElement.classList.contains("lb-close"));
const lbLast = document.querySelector("#lightbox .lb-next");
lbLast.focus();
document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
await wait(60);
check("lightbox Tab wraps last->first", document.activeElement.classList.contains("lb-close"));
document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
await wait(60);
check("lightbox close returns focus to card", document.activeElement === card2);

// chat is still open from earlier flow: Tab trap, then Escape returns focus to toggle
const sendBtn = document.querySelector("#chatForm button");
sendBtn.focus();
document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
await wait(60);
check("chat Tab wraps last->first (close btn)", document.activeElement.id === "chatClose");
document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
await wait(60);
check("chat Escape closes + focus back to toggle", document.activeElement.id === "chatToggle");

// liens sociaux du footer (vrais liens, nouvel onglet, plus de href="#")
const socialLinks = [...document.querySelectorAll('footer nav a[target="_blank"]')];
check("footer: 3 liens sociaux réels (LinkedIn + Instagram + TikTok)",
  socialLinks.length === 3
  && socialLinks.some(a => a.href === "https://www.linkedin.com/in/neostratis-tech-33190b456")
  && socialLinks.some(a => a.href === "https://www.instagram.com/neostratis")
  && socialLinks.some(a => a.href === "https://www.tiktok.com/@neostratis"),
  socialLinks.map(a => a.href).join(", "));
check("footer: liens sociaux en noopener noreferrer",
  socialLinks.every(a => (a.rel || "").includes("noopener") && (a.rel || "").includes("noreferrer")));
check("footer: aucun lien social mort (#)", ![...document.querySelectorAll("footer nav a")].some(a => a.getAttribute("href") === "#"));

// FR strings for new UI
document.querySelector('[data-set-lang="fr"]').click();
await wait(150);
check("skip link FR", document.querySelector(".skip-link").textContent.trim() === "Aller au contenu");
check("project badge Live FR", document.body.textContent.includes("En ligne"));
document.querySelectorAll('[data-set-lang="en"]')[0].click();
await wait(150);
check("skip link back to EN", document.querySelector(".skip-link").textContent.trim() === "Skip to content");
check("no JS errors (P2 block)", errors.length === 0, errors.join(" | "));

window.close();
process.exit(0);
