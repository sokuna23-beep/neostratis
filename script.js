/* NEOSTRATIS — interactions & animations (vanilla JS)
   Reproduces the animation patterns observed on cosmos.studio:
   rolling links, glow CTA, sticky stacking works cards,
   odometer counters, orbiting badges, 60s marquee, carousels. */
(function () {
  "use strict";
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function detectInitialLang() {
    try { var s = localStorage.getItem("neo-lang"); if (s === "fr" || s === "en") return s; } catch (e) {}
    return ((navigator.language || "en").toLowerCase().indexOf("fr") === 0) ? "fr" : "en";
  }
  var currentLang = detectInitialLang();
  function copiedText() { return currentLang === "fr" ? "Copié ✓" : "Copied ✓"; }
  var currentTheme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  function refreshThemeLabel() {
    var b = document.getElementById("themeToggle");
    if (!b) return;
    b.setAttribute("aria-label", currentLang === "fr"
      ? (currentTheme === "dark" ? "Activer le mode clair" : "Activer le mode sombre")
      : (currentTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"));
    b.setAttribute("aria-pressed", String(currentTheme === "dark"));
  }
  function setTheme(theme, store) {
    currentTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = currentTheme;
    if (store !== false) {
      try { localStorage.setItem("neo-theme", currentTheme); } catch (e) {}
    }
    refreshThemeLabel();
  }

  /* Entrance: trigger hero stagger + masked title lines */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { document.body.classList.add("loaded"); });
  });

  document.getElementById("year").textContent = new Date().getFullYear();

  /* Lenis smooth scroll (Cosmos runtime pattern) + smooth anchors */
  var lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    document.documentElement.classList.add("lenis-on");
    var rafLenis = function (t) { lenis.raf(t); requestAnimationFrame(rafLenis); };
    requestAnimationFrame(rafLenis);
  }
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id === "#") { e.preventDefault(); return; }
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (mobileMenu.classList.contains("open")) toggleMenu(false);
      if (lenis) lenis.scrollTo(target, { offset: -84 });
      else target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      /* show the navbar again once the anchored scroll lands */
      setTimeout(function () {
        header.classList.remove("nav-hidden");
        navDown = false; navAnchorY = scrollY;
      }, lenis ? 1500 : 500);
    });
  });
  if (location.hash) {
    setTimeout(function () {
      var h = document.getElementById("header");
      if (h) h.classList.remove("nav-hidden");
    }, 900);
  }

  /* Header state + back-to-top visibility */
  var header = document.getElementById("header");
  var scrollTopBtn = document.getElementById("scrollTop");
  var navAnchorY = 0, navDown = false;
  addEventListener("scroll", function () {
    var y = scrollY;
    header.classList.toggle("scrolled", y > 8);
    scrollTopBtn.classList.toggle("show", y > 700);
    /* cs-navbar pattern: hide on scroll down, show on scroll up (hysteresis) */
    if (y < 140) { header.classList.remove("nav-hidden"); anchorReset(y); }
    else if (y > navAnchorY + 120 && !navDown) { navDown = true; header.classList.add("nav-hidden"); navAnchorY = y; }
    else if (y < navAnchorY - 40 && navDown) { navDown = false; header.classList.remove("nav-hidden"); navAnchorY = y; }
  }, { passive: true });
  function anchorReset(y) { navDown = false; navAnchorY = y; }
  scrollTopBtn.addEventListener("click", function () {
    scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });

  /* Theme toggle + follow system when no explicit choice */
  var themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      setTheme(currentTheme === "dark" ? "light" : "dark");
    });
  }
  if (window.matchMedia) {
    var mqTheme = matchMedia("(prefers-color-scheme: dark)");
    var onThemeChange = function (e) {
      var stored = null;
      try { stored = localStorage.getItem("neo-theme"); } catch (err) {}
      if (!stored) setTheme(e.matches ? "dark" : "light", false);
    };
    if (mqTheme.addEventListener) mqTheme.addEventListener("change", onThemeChange);
  }

  /* Mobile menu */
  var burger = document.getElementById("burger");
  var mobileMenu = document.getElementById("mobileMenu");
  function toggleMenu(force) {
    var open = typeof force === "boolean" ? force : !mobileMenu.classList.contains("open");
    mobileMenu.classList.toggle("open", open);
    if (open) header.classList.remove("nav-hidden");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }
  burger.addEventListener("click", function () { toggleMenu(); });
  mobileMenu.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () { toggleMenu(false); });
  });

  /* Generic reveal on scroll */
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("visible"); revealIO.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll(".reveal").forEach(function (el) { revealIO.observe(el); });

  /* ── Showreel: live 3D sphere (reference sphere, NEOSTRATIS green) ── */
  var srLabel = document.getElementById("srLabel");
  var srIndex = document.getElementById("srIndex");
  var srToggle = document.getElementById("srToggle");
  var srIcon = document.getElementById("srIcon");
  var showreel = document.getElementById("showreel");
  var sphereCanvas = document.getElementById("sphereCanvas");
  var srPaused = false;
  function srAria() {
    srToggle.setAttribute("aria-label", currentLang === "fr"
      ? (srPaused ? "Lire le showreel" : "Mettre le showreel en pause")
      : (srPaused ? "Play the showreel" : "Pause the showreel"));
  }

  /* Geodesic sphere geometry (icosahedron subdivided once) */
  function buildGeodesic() {
    var t = (1 + Math.sqrt(5)) / 2;
    var verts = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]]
      .map(function (v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; });
    var faces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    var midCache = {};
    function midpoint(a, b) {
      var k = a < b ? a + "_" + b : b + "_" + a;
      if (midCache[k] === undefined) {
        var va = verts[a], vb = verts[b];
        var mx = (va[0] + vb[0]) / 2, my = (va[1] + vb[1]) / 2, mz = (va[2] + vb[2]) / 2;
        var l = Math.hypot(mx, my, mz);
        verts.push([mx / l, my / l, mz / l]);
        midCache[k] = verts.length - 1;
      }
      return midCache[k];
    }
    var faces2 = [];
    faces.forEach(function (f) {
      var ab = midpoint(f[0], f[1]), bc = midpoint(f[1], f[2]), ca = midpoint(f[2], f[0]);
      faces2.push([f[0], ab, ca], [ab, f[1], bc], [ca, bc, f[2]], [ab, bc, ca]);
    });
    var edgeSet = {};
    faces2.forEach(function (f) {
      [[f[0], f[1]], [f[1], f[2]], [f[2], f[0]]].forEach(function (e) {
        edgeSet[Math.min(e[0], e[1]) + "_" + Math.max(e[0], e[1])] = e;
      });
    });
    return { verts: verts, edges: Object.values(edgeSet) };
  }
  var GEO = buildGeodesic();

  var sctx = sphereCanvas && sphereCanvas.getContext ? sphereCanvas.getContext("2d") : null;
  var SW = 0, SH = 0, sphereTime = 0, sphereLast = 0, sphereRaf = null;
  var spherePlaying = !reduced, sphereVisible = true;
  function sizeSphere() {
    if (!sphereCanvas || !sctx) return;
    var r = (showreel || sphereCanvas).getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    SW = r.width; SH = r.height;
    sphereCanvas.width = Math.max(1, Math.round(SW * dpr));
    sphereCanvas.height = Math.max(1, Math.round(SH * dpr));
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawSphere();
  }
  function rot(p, ax, ay) {
    var x = p[0], y = p[1], z = p[2];
    var cy = Math.cos(ay), sy = Math.sin(ay);
    var x1 = x * cy - z * sy, z1 = x * sy + z * cy;
    var cx = Math.cos(ax), sx = Math.sin(ax);
    return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
  }
  function mixRGB(a, b, t) {
    return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
  }
  var COL_DEEP = [0, 184, 20], COL_LIGHT = [121, 255, 54];
  function project(p, radius, cx, cy) {
    var persp = 1 / (1 - p[2] * 0.32);
    return { x: cx + p[0] * radius * persp, y: cy + p[1] * radius * persp, s: persp, z: p[2] };
  }
  function drawSphere() {
    if (!sctx || !SW) return;
    var cx = SW / 2, cy = SH * 0.47, R = Math.min(SW, SH) * 0.37;
    var ctx = sctx;
    ctx.clearRect(0, 0, SW, SH);
    /* ambient brand glow */
    var glow = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 2.1);
    glow.addColorStop(0, "rgba(0,229,26,0.16)");
    glow.addColorStop(0.55, "rgba(0,184,20,0.07)");
    glow.addColorStop(1, "rgba(0,184,20,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, SW, SH);
    var t = sphereTime;
    var outerAngY = t * 0.38, outerAngX = 0.42 + Math.sin(t * 0.35) * 0.18;
    var innerAngY = -t * 0.62, innerAngX = -0.25 + Math.cos(t * 0.3) * 0.15;
    var coreR = R * 0.615;
    /* glowing inner core */
    var coreGrad = ctx.createRadialGradient(cx - coreR * 0.35, cy - coreR * 0.4, coreR * 0.08, cx, cy, coreR * 1.05);
    coreGrad.addColorStop(0, "#79FF36");
    coreGrad.addColorStop(0.38, "#00E51A");
    coreGrad.addColorStop(0.78, "#00B814");
    coreGrad.addColorStop(1, "#00590B");
    ctx.fillStyle = coreGrad;
    ctx.beginPath(); ctx.arc(cx, cy, coreR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(121,255,54,0.5)";
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(cx, cy, coreR, 0, Math.PI * 2); ctx.stroke();
    /* transformed points */
    var outerPts = GEO.verts.map(function (v) { return project(rot(v, outerAngX, outerAngY), R, cx, cy); });
    var innerPts = GEO.verts.map(function (v) { return project(rot(v, innerAngX, innerAngY), coreR, cx, cy); });
    /* inner wireframe (counter-rotating, dark lines over the core) */
    ctx.lineWidth = 1.1;
    GEO.edges.forEach(function (e) {
      var a = innerPts[e[0]], b = innerPts[e[1]];
      var zm = (a.z + b.z) / 2;
      if (zm < -0.35) return;
      ctx.strokeStyle = "rgba(3,32,9," + (0.16 + 0.4 * ((zm + 1) / 2)).toFixed(3) + ")";
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    });
    /* outer geodesic wireframe, back-to-front */
    var sorted = GEO.edges.slice().sort(function (e1, e2) {
      return ((outerPts[e1[0]].z + outerPts[e1[1]].z) - (outerPts[e2[0]].z + outerPts[e2[1]].z));
    });
    sorted.forEach(function (e) {
      var a = outerPts[e[0]], b = outerPts[e[1]];
      var zm = (a.z + b.z) / 2, depth = (zm + 1) / 2;
      var c = mixRGB(COL_DEEP, COL_LIGHT, 0.15 + depth * 0.75);
      ctx.strokeStyle = "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + (0.14 + depth * 0.8).toFixed(3) + ")";
      ctx.lineWidth = 0.8 + depth * 1.5;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    });
    /* glowing vertices on the front hemisphere */
    ctx.fillStyle = "#EFFFEB";
    ctx.shadowColor = "rgba(0,229,26,0.9)";
    ctx.shadowBlur = 9;
    outerPts.forEach(function (p) {
      if (p.z < 0.25) return;
      var rr = (1.1 + ((p.z + 1) / 2) * 2.1) * p.s;
      ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, Math.PI * 2); ctx.fill();
    });
    ctx.shadowBlur = 0;
  }
  function sphereFrame(ts) {
    if (!spherePlaying || !sphereVisible) { sphereRaf = null; return; }
    if (sphereLast) sphereTime += Math.min((ts - sphereLast) / 1000, 0.05);
    sphereLast = ts;
    drawSphere();
    sphereRaf = requestAnimationFrame(sphereFrame);
  }
  function startSphere() {
    if (!sctx) return;
    sphereLast = 0;
    if (sphereRaf) cancelAnimationFrame(sphereRaf);
    sphereRaf = requestAnimationFrame(sphereFrame);
  }
  srToggle.addEventListener("click", function () {
    srPaused = !srPaused;
    spherePlaying = !srPaused;
    srIcon.textContent = srPaused ? "▶" : "❚❚";
    srAria();
    if (showreel) showreel.classList.toggle("paused", srPaused);
    if (spherePlaying) startSphere();
    else { if (sphereRaf) cancelAnimationFrame(sphereRaf); sphereRaf = null; }
  });
  if (sphereCanvas && sctx) {
    sizeSphere();
    if (reduced) { srPaused = true; spherePlaying = false; srIcon.textContent = "▶"; srAria(); }
    else if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          sphereVisible = e.isIntersecting;
          if (sphereVisible && spherePlaying) startSphere();
          else if (sphereRaf) { cancelAnimationFrame(sphereRaf); sphereRaf = null; }
        });
      }, { threshold: 0.04 }).observe(showreel);
      startSphere();
    } else startSphere();
  }

  /* ── Marquee: duplicate group for a seamless -50% loop ── */
  var mq = document.getElementById("marqueeGroup");
  mq.innerHTML += mq.innerHTML;
  var noteTrack = document.getElementById("noteTrack");
  if (noteTrack) noteTrack.innerHTML += noteTrack.innerHTML;

  /* ── Works: sticky stacking — scale/darken previous card as the next arrives ── */
  var stackItems = Array.prototype.slice.call(document.querySelectorAll(".stack-item"));
  var stackCards = stackItems.map(function (it) { return it.querySelector(".stack-card"); });
  function updateStack() {
    if (reduced) return;
    var vh = innerHeight;
    stackItems.forEach(function (item, i) {
      var card = stackCards[i];
      if (i === stackItems.length - 1) { card.style.transform = ""; card.style.filter = ""; return; }
      var nextRect = stackItems[i + 1].getBoundingClientRect();
      /* progress: 0 when next card is one viewport away → 1 when it sticks */
      var progress = (vh - nextRect.top) / (vh * 0.85);
      progress = Math.max(0, Math.min(1, progress));
      var scale = 1 - progress * 0.055 * Math.min(i + 1, 3);
      card.style.transform = "scale(" + scale.toFixed(4) + ") rotateX(" + (-progress * 5).toFixed(2) + "deg)";
      card.style.filter = "brightness(" + (1 - progress * 0.22).toFixed(3) + ")";
    });
  }
  var ticking = false;
  addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(function () { updateStack(); updateParallax(); updateTimeline(); ticking = false; });
    }
  }, { passive: true });
  addEventListener("resize", function () { updateStack(); updateParallax(); updateTimeline(); sizeSphere(); });
  updateStack();

  /* ── Odometer counters ── */
  var statsSection = document.querySelector(".stats");
  document.querySelectorAll(".odo").forEach(function (odo) {
    odo.style.setProperty("--n", odo.dataset.n);
  });
  var statsIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { statsSection.classList.add("play"); statsIO.disconnect(); }
    });
  }, { threshold: 0.25 });
  statsIO.observe(statsSection);

  /* ── Footer giant word: letters rise staggered ── */
  var giant = document.getElementById("footerGiant");
  var giantIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { giant.classList.add("play"); giantIO.disconnect(); }
    });
  }, { threshold: 0.35 });
  giantIO.observe(giant);

  /* ── Services accordion (one open at a time) ── */
  var services = document.querySelectorAll(".service");
  function openService(i) {
    services.forEach(function (s, k) { s.classList.toggle("open", k === i); });
  }
  services.forEach(function (svc, i) {
    svc.querySelector(".service-head").addEventListener("click", function () {
      var wasOpen = svc.classList.contains("open");
      services.forEach(function (s) { s.classList.remove("open"); });
      if (!wasOpen) svc.classList.add("open");
    });
    svc.dataset.index = i;
  });
  /* Hero pills / dropdown / footer links open the right service */
  document.querySelectorAll("[data-open-service]").forEach(function (link) {
    link.addEventListener("click", function () {
      openService(+link.dataset.openService);
    });
  });

  /* ── Vision carousel (Mission / Vision / Philosophy) ── */
  var qTrack = document.getElementById("quoteTrack");
  var qTotal = qTrack.children.length, qIdx = 0, qTimer = null;
  var qCount = document.getElementById("quoteCount");
  function qGo(n) {
    qIdx = (n + qTotal) % qTotal;
    qTrack.style.transform = "translateX(-" + qIdx * 100 + "%)";
    qCount.textContent = String(qIdx + 1).padStart(2, "0") + " / " + String(qTotal).padStart(2, "0");
  }
  function qAuto() { clearInterval(qTimer); if (!reduced) qTimer = setInterval(function () { qGo(qIdx + 1); }, 6000); }
  document.getElementById("quoteNext").addEventListener("click", function () { qGo(qIdx + 1); qAuto(); });
  document.getElementById("quotePrev").addEventListener("click", function () { qGo(qIdx - 1); qAuto(); });
  qGo(0); qAuto();

  /* ── FAQ accordion ── */
  document.querySelectorAll(".faq").forEach(function (faq) {
    faq.querySelector("button").addEventListener("click", function () {
      var wasOpen = faq.classList.contains("open");
      document.querySelectorAll(".faq.open").forEach(function (f) { f.classList.remove("open"); });
      if (!wasOpen) faq.classList.add("open");
    });
  });

  /* ── Copy email (Cosmos copy-icon → check micro-animation) ── */
  var EMAIL = "hello@neostratis.com";
  function copyEmail(done) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = EMAIL; ta.style.cssText = "position:fixed;left:-9999px";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      ta.remove(); done();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(EMAIL).then(done, fallback);
    } else fallback();
  }
  var copyBtn = document.getElementById("copyMail");
  var copyIcon = document.getElementById("copyIcon");
  var copyText = document.getElementById("copyText");
  copyBtn.addEventListener("click", function () {
    copyEmail(function () {
      copyIcon.classList.add("done");
      copyText.textContent = copiedText();
      setTimeout(function () {
        copyIcon.classList.remove("done");
        copyText.textContent = EMAIL;
      }, 1400);
    });
  });
  document.getElementById("copyMailFooter").addEventListener("click", function () {
    var t = document.getElementById("copyTextFooter");
    copyEmail(function () {
      t.textContent = copiedText();
      setTimeout(function () { t.textContent = EMAIL; }, 1400);
    });
  });

  /* ── Contact form (demo validation) ── */
  var form = document.getElementById("contactForm");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true;
    form.querySelectorAll("[required]").forEach(function (input) {
      var valid = input.value.trim() !== "" &&
        (input.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value));
      input.classList.toggle("err", !valid);
      if (!valid) ok = false;
    });
    if (!ok) return;
    document.getElementById("formOk").hidden = false;
    form.reset();
  });

  /* ════════════════ ADDED ANIMATIONS (layer 2, from Cosmos) ════════════════ */

  /* ── SplitText-style headings: words rise from masks, staggered ── */
  function splitWords(root) {
    if (!root.dataset.enHtml) root.dataset.enHtml = root.innerHTML;
    var wi = 0;
    function wrapText(txt) {
      var frag = document.createDocumentFragment();
      txt.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
        var mask = document.createElement("span"); mask.className = "sw";
        var inner = document.createElement("span"); inner.className = "swi";
        inner.style.setProperty("--wi", wi++);
        inner.textContent = part;
        mask.appendChild(inner); frag.appendChild(mask);
      });
      return frag;
    }
    function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) { if (child.nodeValue.trim()) child.replaceWith(wrapText(child.nodeValue)); }
        else if (child.nodeType === 1) walk(child);
      });
    }
    walk(root);
    root.classList.add("split");
  }
  var splitIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("split-on"); splitIO.unobserve(e.target); }
    });
  }, { threshold: 0.3 });
  document.querySelectorAll("main h2").forEach(function (h2, i) {
    h2.dataset.hidx = i;
    splitWords(h2);
    splitIO.observe(h2);
  });
  var FR_HEADINGS = [
    "Des projets qui <em>font avancer les choses</em>",
    "Du Sénégal vers l’Afrique — <em>et au-delà</em>",
    "Quatre domaines, <em>une seule équipe</em>",
    "Penser. Construire. Créer. <em>Transformer.</em>",
    "De bonnes <em>questions,</em> des réponses directes"
  ];
  function refreshHeadings() {
    document.querySelectorAll("main h2.split").forEach(function (h2) {
      var wasOn = h2.classList.contains("split-on");
      h2.classList.remove("split-on");
      h2.innerHTML = currentLang === "fr" ? FR_HEADINGS[+h2.dataset.hidx] : h2.dataset.enHtml;
      splitWords(h2);
      if (wasOn) { void h2.offsetWidth; h2.classList.add("split-on"); }
    });
  }

  /* ── Scrollspy: active section dot in nav ── */
  var spyLinks = document.querySelectorAll(".nav a.roll-link");
  var spyIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        spyLinks.forEach(function (a) {
          a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id);
        });
      }
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  ["works", "vision", "services", "faq"].forEach(function (id) {
    var s = document.getElementById(id);
    if (s) spyIO.observe(s);
  });

  /* ── Parallax (ScrollTrigger scrub pattern) ── */
  var pxEls = document.querySelectorAll("[data-parallax]");
  function updateParallax() {
    if (reduced || !pxEls.length) return;
    var vh = innerHeight;
    pxEls.forEach(function (el) {
      var r = (el.parentElement || el).getBoundingClientRect();
      var p = ((r.top + r.height / 2) - vh / 2) / vh;
      p = Math.max(-1, Math.min(1, p));
      var amt = +(el.getAttribute("data-parallax") || 18);
      var base = el.classList.contains("studio-img") ? " scale(1.14)" : "";
      el.style.transform = "translateY(" + (-p * amt).toFixed(1) + "px)" + base;
    });
  }

  /* ── Timeline scrub: progress line + step dots pop as you scroll ── */
  var methodSec = document.querySelector(".method-sec");
  var tlFill = document.getElementById("tlFill");
  var tlDots = document.querySelectorAll(".tl-dot");
  var tlSteps = document.querySelectorAll(".process-grid .step");
  function updateTimeline() {
    if (!methodSec) return;
    if (reduced) {
      if (tlFill) tlFill.style.transform = "scaleX(1)";
      tlDots.forEach(function (d) { d.classList.add("on"); });
      tlSteps.forEach(function (s) { s.classList.add("on"); });
      return;
    }
    var r = methodSec.getBoundingClientRect(), vh = innerHeight;
    var prog = (vh * 0.88 - r.top) / (r.height * 0.75);
    prog = Math.max(0, Math.min(1, prog));
    if (tlFill) tlFill.style.transform = "scaleX(" + prog.toFixed(3) + ")";
    tlSteps.forEach(function (s, i) { s.classList.toggle("on", prog >= (i + 0.5) / tlSteps.length); });
    tlDots.forEach(function (d, i) { d.classList.toggle("on", prog >= (i + 0.5) / tlDots.length); });
  }
  updateParallax(); updateTimeline();

  /* ── Lightbox (cs-lightbox pattern) ── */
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbTitle = document.getElementById("lbTitle");
  var lbMeta = document.getElementById("lbMeta");
  var lbIndex = 0, lbOpen = false, lbLastFocus = null;
  if (lbImg) lbImg.removeAttribute("src");
  /* Focus trap helper (lightbox + chat) */
  function focusablesIn(root) {
    return Array.prototype.slice.call(
      root.querySelectorAll("button,a[href],input,select,textarea,[tabindex]:not([tabindex='-1'])")
    ).filter(function (el) { return !el.disabled; });
  }
  function trapTab(e, root) {
    var f = focusablesIn(root);
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1], inside = root.contains(document.activeElement);
    if (e.shiftKey) {
      if (document.activeElement === first || !inside) { e.preventDefault(); last.focus(); }
    } else if (document.activeElement === last || !inside) {
      e.preventDefault(); first.focus();
    }
  }
  function lbData(i) {
    var card = stackCards[i];
    var img = card.querySelector("img");
    return {
      src: img.getAttribute("src"),
      alt: img.getAttribute("alt") || "",
      title: card.querySelector(".stack-info h3").textContent.trim(),
      cat: card.querySelector(".stack-label span:last-child").textContent.trim()
    };
  }
  function refreshLightboxCaption() {
    if (!lbOpen) return;
    var d = lbData(lbIndex);
    lbTitle.textContent = d.title;
    lbMeta.textContent = d.cat;
  }
  function refreshCardLabels() {
    stackCards.forEach(function (c) {
      c.setAttribute("aria-label", currentLang === "fr" ? "Aperçu du projet" : "Open project preview");
    });
  }
  function openLightbox(i, triggerEl) {
    var wasOpen = lbOpen;
    lbIndex = (i + stackCards.length) % stackCards.length;
    var d = lbData(lbIndex);
    lbImg.setAttribute("src", d.src);
    lbImg.setAttribute("alt", d.alt);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    lbOpen = true;
    document.body.style.overflow = "hidden";
    if (lenis) lenis.stop();
    refreshLightboxCaption();
    if (!wasOpen) {
      lbLastFocus = triggerEl || document.activeElement;
      var closeBtn = lightbox.querySelector(".lb-close");
      if (closeBtn) closeBtn.focus();
    }
  }
  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    lbOpen = false;
    document.body.style.overflow = "";
    if (lenis) lenis.start();
    if (lbLastFocus && lbLastFocus.focus) lbLastFocus.focus();
    lbLastFocus = null;
  }
  stackCards.forEach(function (card, i) {
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.addEventListener("click", function () { openLightbox(i, card); });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(i, card); }
    });
  });
  document.querySelectorAll("[data-lb-close]").forEach(function (el) {
    el.addEventListener("click", closeLightbox);
  });
  document.getElementById("lbPrev").addEventListener("click", function () { openLightbox(lbIndex - 1); });
  document.getElementById("lbNext").addEventListener("click", function () { openLightbox(lbIndex + 1); });

  /* ── Chat widget (cs-chat pattern) ── */
  var CHAT = {
    en: {
      sub: "Answers instantly", ph: "Write your message…",
      greet: "Hello! 👋 Welcome to NEOSTRATIS. Ask me about our services, where we're based, or how to start a project.",
      q: ["Our services", "How to start a project?", "Where are you based?"],
      aServices: "We cover four fields with one multidisciplinary team: software & AI development, digital strategy & transformation, creative & digital communication (brand, photo, video), and innovation & research. Which field matches your project?",
      aPrice: "Every project is scoped after a short discovery call. Send your idea through the contact form and we'll reply within one business day with the next steps and an estimate.",
      aContact: "You can write to us at hello@neostratis.com — or book a discovery call with the green button at the top of the page.",
      aWhere: "NEOSTRATIS was born in Senegal, with ambitions across Africa and beyond. 🌍",
      aStart: "Tell us about your idea in the contact form above — we reply within one business day, then we map the strategy, scope and next steps together.",
      aDefault: "Good question! For anything more specific, leave us a message in the contact form — a human from our team will reply within one business day. You can also ask me about our services, prices, location, or how to start a project."
    },
    fr: {
      sub: "Répond aussitôt", ph: "Écrivez votre message…",
      greet: "Bonjour ! 👋 Bienvenue chez NEOSTRATIS. Posez-moi vos questions sur nos services, notre implantation, ou comment démarrer un projet.",
      q: ["Nos services", "Comment démarrer un projet ?", "Où êtes-vous basés ?"],
      aServices: "Nous couvrons quatre domaines avec une seule équipe pluridisciplinaire : développement logiciel & IA, stratégie & transformation digitale, communication créative & digitale (marque, photo, vidéo), et innovation & recherche. Lequel correspond à votre projet ?",
      aPrice: "Chaque projet est cadré après un court appel découverte. Envoyez votre idée via le formulaire de contact : réponse sous un jour ouvré avec les prochaines étapes et une estimation.",
      aContact: "Écrivez-nous à hello@neostratis.com — ou réservez un appel découverte avec le bouton vert en haut de page.",
      aWhere: "NEOSTRATIS est née au Sénégal, avec des ambitions à travers l’Afrique et au-delà. 🌍",
      aStart: "Parlez-nous de votre idée dans le formulaire de contact ci-dessus — réponse sous un jour ouvré, puis nous définissons ensemble la stratégie, le périmètre et les prochaines étapes.",
      aDefault: "Bonne question ! Pour tout ce qui est plus précis, laissez-nous un message dans le formulaire de contact — un humain de notre équipe répondra sous un jour ouvré. Vous pouvez aussi me demander nos services, nos tarifs, notre implantation, ou comment démarrer un projet."
    }
  };
  var chatToggle = document.getElementById("chatToggle");
  var chatPanel = document.getElementById("chatPanel");
  var chatMsgs = document.getElementById("chatMsgs");
  var chatForm = document.getElementById("chatForm");
  var chatInput = document.getElementById("chatInput");
  var chatSub = document.getElementById("chatSub");
  var chatOpen = false, chatBooted = false;
  function refreshChatChrome() {
    var L = CHAT[currentLang];
    chatSub.textContent = L.sub;
    chatInput.placeholder = L.ph;
    document.querySelectorAll("[data-chat-q]").forEach(function (b) {
      b.textContent = L.q[+b.getAttribute("data-chat-q")];
    });
    chatToggle.setAttribute("aria-label", currentLang === "fr"
      ? (chatOpen ? "Fermer le chat" : "Ouvrir le chat")
      : (chatOpen ? "Close chat" : "Open chat"));
  }
  function chatScroll() { chatMsgs.scrollTop = chatMsgs.scrollHeight; }
  function addMsg(text, who) {
    var d = document.createElement("div");
    d.className = "msg " + who;
    d.textContent = text;
    chatMsgs.appendChild(d);
    chatScroll();
    return d;
  }
  function chatAnswer(text) {
    var t = text.toLowerCase(), L = CHAT[currentLang];
    if (/service|offre|prestation|expertise|proposez|que faites/.test(t)) return L.aServices;
    if (/prix|tarif|coût|cout|budget|devis|combien|price|cost|quote/.test(t)) return L.aPrice;
    if (/contact|email|e-mail|mail|joindre|appeler|téléphone|telephone|phone/.test(t)) return L.aContact;
    if (/sénégal|senegal|basé|base|où|where|based|location|afrique|africa/.test(t)) return L.aWhere;
    if (/commencer|démarrer|demarrer|projet|project|start|begin|how/.test(t)) return L.aStart;
    return L.aDefault;
  }
  function sendChat(text) {
    var val = (text || "").trim();
    if (!val) return;
    addMsg(val, "user");
    var typing = document.createElement("div");
    typing.className = "msg bot typing";
    typing.innerHTML = "<i></i><i></i><i></i>";
    chatMsgs.appendChild(typing);
    chatScroll();
    setTimeout(function () { typing.remove(); addMsg(chatAnswer(val), "bot"); }, 950);
  }
  function setChatOpen(open) {
    var wasChatOpen = chatOpen;
    chatOpen = open;
    chatPanel.classList.toggle("open", open);
    chatPanel.setAttribute("aria-hidden", String(!open));
    chatToggle.classList.toggle("open", open);
    chatToggle.setAttribute("aria-expanded", String(open));
    refreshChatChrome();
    if (open) {
      if (!chatBooted) {
        chatBooted = true;
        setTimeout(function () { addMsg(CHAT[currentLang].greet, "bot"); }, 250);
      }
      setTimeout(function () { chatInput.focus(); }, 350);
    } else if (wasChatOpen) {
      chatToggle.focus();
    }
  }
  chatToggle.addEventListener("click", function () { setChatOpen(!chatOpen); });
  document.getElementById("chatClose").addEventListener("click", function () { setChatOpen(false); });
  chatForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = chatInput.value;
    chatInput.value = "";
    sendChat(v);
  });
  document.querySelectorAll("[data-chat-q]").forEach(function (b) {
    b.addEventListener("click", function () { sendChat(b.textContent); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Tab") {
      if (lbOpen) trapTab(e, lightbox);
      else if (chatOpen) trapTab(e, chatPanel);
    }
    if (e.key === "Escape") {
      if (lbOpen) closeLightbox();
      else if (chatOpen) setChatOpen(false);
    }
    if (lbOpen && e.key === "ArrowRight") openLightbox(lbIndex + 1);
    if (lbOpen && e.key === "ArrowLeft") openLightbox(lbIndex - 1);
  });

  /* ── Favicon tab animation (Cosmos tabattn pattern) ── */
  (function () {
    if (reduced) return;
    var tabLink = document.querySelector('link[rel="icon"]');
    if (!tabLink) return;
    var frames = [];
    "NEOSTRATIS".split("").forEach(function (ch, i, arr) {
      var c = document.createElement("canvas");
      c.width = c.height = 64;
      var x = c.getContext("2d");
      x.fillStyle = "#071014";
      x.beginPath();
      if (x.roundRect) x.roundRect(2, 2, 60, 60, 14); else x.rect(2, 2, 60, 60);
      x.fill();
      x.font = "800 32px Montserrat, Arial, sans-serif";
      x.textAlign = "center"; x.textBaseline = "middle";
      x.fillStyle = i === arr.length - 1 ? "#00E51A" : "#FFFFFF";
      x.fillText(ch, 32, 34);
      frames.push(c.toDataURL("image/png"));
    });
    var gc = document.createElement("canvas");
    gc.width = gc.height = 64;
    var gx = gc.getContext("2d");
    gx.fillStyle = "#071014";
    gx.beginPath();
    if (gx.roundRect) gx.roundRect(2, 2, 60, 60, 14); else gx.rect(2, 2, 60, 60);
    gx.fill();
    var grad = gx.createLinearGradient(12, 12, 52, 52);
    grad.addColorStop(0, "#00B814"); grad.addColorStop(0.55, "#00E51A"); grad.addColorStop(1, "#79FF36");
    gx.fillStyle = grad;
    gx.beginPath(); gx.arc(32, 32, 15, 0, 7); gx.fill();
    frames.push(gc.toDataURL("image/png"));
    var tabTimer = null, tabIdx = 0;
    function tabStart() {
      if (tabTimer) return;
      tabIdx = 0;
      document.title = currentLang === "fr" ? "👋 Revenez chez NEOSTRATIS" : "👋 Come back to NEOSTRATIS";
      tabTimer = setInterval(function () {
        tabIdx++;
        tabLink.href = frames[tabIdx % frames.length];
        if (tabIdx % 3 === 0) {
          document.title = (tabIdx % 6 === 0)
            ? (currentLang === "fr" ? "👋 Revenez chez NEOSTRATIS" : "👋 Come back to NEOSTRATIS")
            : (currentLang === "fr" ? "✨ Innover. Connecter. Avancer." : "✨ Beyond Ideas. Into Impact.");
        }
      }, 900);
    }
    function tabStop() {
      clearInterval(tabTimer); tabTimer = null;
      tabLink.href = "assets/favicon.png";
      document.title = currentLang === "fr"
        ? "NEOSTRATIS — Innover. Connecter. Avancer."
        : "NEOSTRATIS — Beyond Ideas. Into Impact.";
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) tabStart(); else tabStop();
    });
  })();

  /* ════════════════ LANGUAGE SWITCHER FR / EN ════════════════
     Text-node dictionary: every visible string is captured once
     (English), then swapped EN ⇄ FR. Choice persisted in
     localStorage; default = stored choice, else browser language. */
  var FR = {
    "Works": "Réalisations",
    "From Senegal — to the world": "Du Sénégal vers le monde",
    "Book a call": "Réserver un appel",
    "Open menu": "Ouvrir le menu",
    "NEOSTRATIS — home": "NEOSTRATIS — accueil",
    "NEOSTRATIS emblem": "Emblème NEOSTRATIS",
    "Main navigation": "Navigation principale",
    "01 · Technology & Software": "01 · Technologie & Logiciels",
    "Web, mobile, custom platforms & AI": "Web, mobile, plateformes sur mesure & IA",
    "02 · Strategy & Transformation": "02 · Stratégie & Transformation",
    "Consulting, optimisation & product strategy": "Conseil, optimisation & stratégie produit",
    "03 · Creative & Communication": "03 · Créatif & Communication",
    "Brand, content, photo & video": "Marque, contenu, photo & vidéo",
    "04 · Innovation & Research": "04 · Innovation & Recherche",
    "Emerging tech, prototypes & experiments": "Technologies émergentes, prototypes & expériences",
    "NEOSTRATIS — Beyond Ideas. Into Impact.": "NEOSTRATIS — Innover. Connecter. Avancer.",
    "From Senegal, across Africa and beyond.": "Du Sénégal, à travers l’Afrique et au-delà.",
    "Technology & Software": "Technologie & Logiciels",
    "Digital Strategy": "Stratégie digitale",
    "Creative & Communication": "Créatif & Communication",
    "Innovation & Research": "Innovation & Recherche",
    "We are NEOSTRATIS": "Nous sommes NEOSTRATIS",
    "Transforming ideas into": "Transformer vos idées en",
    "scalable,": "des solutions",
    "meaningful": "significatives",
    "impactful": "à impact",
    "solutions": "réel",
    "NEOSTRATIS is a multidisciplinary technology and innovation company. We bridge the gap between": "NEOSTRATIS est une entreprise technologique et d’innovation pluridisciplinaire. Nous faisons le pont entre",
    "strategy, technology, creativity and business": "la stratégie, la technologie, la créativité et les affaires",
    "— bringing together developers, designers, researchers, videographers, communicators and strategists to solve real-world problems.": "— en réunissant développeurs, designers, chercheurs, vidéastes, communicants et stratèges pour résoudre des problèmes concrets.",
    "Start a project": "Démarrer un projet",
    "Explore our works": "Découvrir nos réalisations",
    "Based in Senegal": "Basé au Sénégal",
    "· ambitions across Africa and beyond": "· des ambitions à travers l’Afrique et au-delà",
    "Technology — data platform and dashboards": "Technologie — plateforme de données et tableaux de bord",
    "Strategy — team workshop": "Stratégie — atelier d’équipe",
    "Creative — film production": "Créatif — production vidéo",
    "Innovation — artificial intelligence and robotics": "Innovation — intelligence artificielle et robotique",
    "Our philosophy — four commitments, every project": "Notre philosophie — quatre engagements, à chaque projet",
    "Think": "Penser", "Build": "Construire", "Create": "Créer", "Transform": "Transformer",
    "strategically.": "stratégiquement.", "intelligently.": "intelligemment.",
    "boldly.": "avec audace.", "continuously.": "en continu.",
    "Selected works": "Réalisations sélectionnées",
    "Projects that": "Des projets qui",
    "move things forward": "font avancer les choses",
    "Designed & built by NEOSTRATIS — click any project to view it full-screen.": "Conçu et développé par NEOSTRATIS — cliquez sur un projet pour l’afficher en plein écran.",
    "Technology": "Technologie", "Strategy": "Stratégie", "Creative": "Créatif",
    "Mobile booking platform — accommodation, vehicles, restaurants and local professionals.": "Plateforme de réservation mobile — logements, véhicules, restaurants et professionnels près de chez vous.",
    "Mobile App": "Application mobile",
    "Employment platform connecting talents with job opportunities — candidates, recruiters & admins.": "Plateforme d’emploi connectant les talents aux opportunités — candidats, recruteurs & administrateurs.",
    "Employment Platform": "Plateforme emploi",
    "Commerce management app — sales, stock, credit sales, expenses & reports in FCFA.": "Application de gestion de commerce — caisse, stock, ventes à crédit, dépenses et rapports en FCFA.",
    "Commerce App": "Application commerce",
    "NEOSTRATIS Identity": "Identité NEOSTRATIS",
    "Official logo & brand system — Innover. Connecter. Avancer.": "Logo officiel & système de marque — Innover. Connecter. Avancer.",
    "Brand Identity": "Identité de marque",
    "Official": "Officiel",
    "View project ↗": "Voir le projet ↗",
    "Jokko Reserve — mobile booking platform promo artwork": "Jokko Reserve — visuel promotionnel de la plateforme de réservation mobile",
    "Jappal Job — employment platform promo artwork": "Jàppal Job — visuel promotionnel de la plateforme emploi",
    "Kopar — commerce management app promo artwork": "Kopar — visuel promotionnel de l’application de gestion de commerce",
    "NEOSTRATIS official logo and brand identity": "Logo officiel et identité de marque NEOSTRATIS",
    "One company, four fields of expertise": "Une entreprise, quatre domaines d’expertise",
    "Technology services — software, AI, automation, platforms": "Services technologiques — logiciel, IA, automatisation, plateformes",
    "Strategy services — transformation, consulting, optimisation": "Services stratégiques — transformation, conseil, optimisation",
    "Creative services — brand, content, photo & video": "Services créatifs — marque, contenu, photo & vidéo",
    "Innovation focuses — research, prototypes, new opportunities": "Focus innovation — recherche, prototypes, nouvelles opportunités",
    "NEOSTRATIS multidisciplinary team working together": "Équipe pluridisciplinaire NEOSTRATIS au travail",
    "One team, many disciplines": "Une équipe, de nombreuses disciplines",
    "Developers · designers · researchers · creators · strategists": "Développeurs · designers · chercheurs · créateurs · stratèges",
    "Our vision": "Notre vision",
    "From Senegal to Africa —": "Du Sénégal vers l’Afrique —",
    "and beyond": "et au-delà",
    "We envision NEOSTRATIS as a leading multidisciplinary technology company originating from Senegal, with ambitions extending across Africa and beyond — a company where developers, designers, researchers, videographers, communicators and strategists collaborate to create solutions that matter.": "Nous imaginons NEOSTRATIS comme une entreprise technologique pluridisciplinaire de référence, née au Sénégal, avec des ambitions à travers l’Afrique et au-delà — une entreprise où développeurs, designers, chercheurs, vidéastes, communicants et stratèges collaborent pour créer des solutions qui comptent.",
    "We don't just build products. We build": "Nous ne construisons pas seulement des produits. Nous construisons",
    "ideas, systems and experiences": "des idées, des systèmes et des expériences",
    "that move businesses and society forward.": "qui font avancer les entreprises et la société.",
    "Think strategically": "Penser stratégiquement",
    "Research and analysis before building.": "Recherche et analyse avant de construire.",
    "Build intelligently": "Construire intelligemment",
    "Technology engineered to scale.": "Une technologie conçue pour passer à l’échelle.",
    "Create boldly": "Créer avec audace",
    "Creative work with identity and story.": "Un travail créatif avec identité et récit.",
    "Transform continuously": "Transformer en continu",
    "Ideas iterated into real impact.": "Des idées itérées jusqu’à un impact réel.",
    "Book a discovery call": "Réserver un appel découverte",
    "Our mission is to bridge the gap between": "Notre mission : relier",
    "Transform ideas into": "Nous transformons les idées en",
    "meaningful, scalable and impactful": "solutions significatives, évolutives",
    "solutions.": "à impact réel.",
    "Think strategically. Build intelligently.": "Penser stratégiquement. Construire intelligemment.",
    "Create boldly.": "Créer avec audace.",
    "Transform continuously.": "Transformer en continu.",
    "Philosophy": "Philosophie",
    "Previous": "Précédent", "Next": "Suivant",
    "Services & fields": "Services & domaines",
    "Four fields,": "Quatre domaines,",
    "one team": "une seule équipe",
    "Technology & Software Development": "Technologie & Développement logiciel",
    "Digital Strategy & Transformation": "Stratégie & Transformation digitale",
    "Creative & Digital Communication": "Créatif & Communication digitale",
    "We design and build the technical core of your ideas — from web and mobile applications to AI-powered platforms and automated infrastructure.": "Nous concevons et construisons le cœur technique de vos idées — des applications web et mobiles aux plateformes IA et aux infrastructures automatisées.",
    "Web applications": "Applications web",
    "Mobile applications": "Applications mobiles",
    "Custom software & platforms": "Logiciels & plateformes sur mesure",
    "AI & intelligent solutions": "IA & solutions intelligentes",
    "Automation & infrastructure": "Automatisation & infrastructure",
    "Emerging technologies": "Technologies émergentes",
    "Software development and dashboards": "Développement logiciel et tableaux de bord",
    "We help businesses and institutions plan their digital future: where to invest, what to simplify, and how your product strategy creates measurable value.": "Nous aidons entreprises et institutions à planifier leur avenir digital : où investir, quoi simplifier, et comment votre stratégie produit crée une valeur mesurable.",
    "Technology consulting": "Conseil technologique",
    "Strategic planning": "Planification stratégique",
    "Process optimisation": "Optimisation des processus",
    "Product strategy": "Stratégie produit",
    "Strategy workshop with the team": "Atelier stratégique avec l’équipe",
    "Brands people remember and stories people share: identity, digital experiences, and content produced in-house — photo, video and beyond.": "Des marques dont on se souvient et des histoires que l’on partage : identité, expériences digitales et contenus produits en interne — photo, vidéo et plus encore.",
    "Brand identity": "Identité de marque",
    "Visual design": "Design visuel",
    "Websites & experiences": "Sites web & expériences",
    "Marketing strategy": "Stratégie marketing",
    "Photo & video production": "Production photo & vidéo",
    "Content & storytelling": "Contenu & storytelling",
    "Video and content production": "Production vidéo et de contenu",
    "The lab inside NEOSTRATIS: we explore what comes next, experiment fast, and turn promising concepts into prototypes you can touch.": "Le laboratoire de NEOSTRATIS : nous explorons ce qui vient après, nous expérimentons vite, et nous transformons les concepts prometteurs en prototypes concrets.",
    "Research & experimentation": "Recherche & expérimentation",
    "Concepts & prototypes": "Concepts & prototypes",
    "Opportunity spotting": "Détection d’opportunités",
    "Innovation and artificial intelligence research": "Recherche en innovation et intelligence artificielle",
    "How we work": "Notre méthode",
    "Think. Build. Create.": "Penser. Construire. Créer.",
    "Transform.": "Transformer.",
    "Research, analysis and strategy — we understand the problem and the opportunity before anything is built.": "Recherche, analyse et stratégie — nous comprenons le problème et l’opportunité avant de rien construire.",
    "Software, platforms and intelligently automated systems, engineered to scale.": "Logiciels, plateformes et systèmes automatisés intelligents, conçus pour évoluer.",
    "Identity, experiences and content that give the product a face and a story.": "Identité, expériences et contenus qui donnent au produit un visage et une histoire.",
    "Launch, measure, iterate — ideas continuously turned into impact.": "Lancer, mesurer, itérer — des idées transformées en permanence en impact.",
    "Good": "De bonnes",
    "straight answers": "des réponses directes",
    "What is NEOSTRATIS?": "Qu’est-ce que NEOSTRATIS ?",
    "Where are you based?": "Où êtes-vous basés ?",
    "What can you do for us?": "Que pouvez-vous faire pour nous ?",
    "Who will work on our project?": "Qui travaillera sur notre projet ?",
    "How do we start?": "Par où commencer ?",
    "A multidisciplinary technology and innovation company focused on transforming ideas into meaningful, scalable and impactful solutions — at the intersection of technology, strategy, creativity and business.": "Une entreprise technologique et d’innovation pluridisciplinaire, concentrée sur la transformation d’idées en solutions significatives, évolutives et à impact — au croisement de la technologie, de la stratégie, de la créativité et des affaires.",
    "NEOSTRATIS originates from Senegal, with ambitions extending across Africa and beyond.": "NEOSTRATIS est née au Sénégal, avec des ambitions à travers l’Afrique et au-delà.",
    "Four fields, one team: software & AI development, digital strategy and transformation, creative & digital communication, and innovation & research — from a single brief to a complete product.": "Quatre domaines, une seule équipe : développement logiciel & IA, stratégie et transformation digitale, communication créative & digitale, innovation & recherche — d’un brief unique à un produit complet.",
    "A multidisciplinary team matched to your challenge: developers, designers, researchers, videographers, communicators and strategists collaborating under one roof.": "Une équipe pluridisciplinaire adaptée à votre défi : développeurs, designers, chercheurs, vidéastes, communicants et stratèges qui collaborent sous un même toit.",
    "Book a discovery call using the form — tell us about your idea and we'll map the strategy, scope and next steps together.": "Réservez un appel découverte via le formulaire — parlez-nous de votre idée et nous définirons ensemble la stratégie, le périmètre et les prochaines étapes.",
    "Beyond ideas.": "Au-delà des idées.",
    "Into impact.": "Vers l’impact.",
    "Tell us about your project — reply within one business day.": "Parlez-nous de votre projet — réponse sous un jour ouvré.",
    "Your name": "Votre nom",
    "e.g. Awa Ndiaye": "ex. Awa Ndiaye",
    "Field of interest": "Domaine d’intérêt",
    "Strategy & Transformation": "Stratégie & Transformation",
    "Not sure yet": "Pas encore sûr",
    "Your message": "Votre message",
    "Describe your idea in a few sentences…": "Décrivez votre idée en quelques phrases…",
    "Send my request": "Envoyer ma demande",
    "✓ Thank you! This is a demo form — connect it to your mailbox or CRM to receive requests for real.": "✓ Merci ! Ceci est un formulaire de démonstration — connectez-le à votre boîte mail ou CRM pour recevoir les demandes pour de vrai.",
    "Or write to us": "Ou écrivez-nous",
    "Copy email address": "Copier l’adresse e-mail",
    "Multidisciplinary technology & innovation company.": "Entreprise technologique et d’innovation pluridisciplinaire.",
    "Beyond Ideas. Into Impact.": "Innover. Connecter. Avancer.",
    "Footer navigation": "Navigation du pied de page",
    "Fields": "Domaines",
    "Company": "Entreprise",
    "Connect": "Réseaux",
    "NEOSTRATIS — Innovate, Connect, Advance": "NEOSTRATIS — Innover, Connecter, Avancer",
    "NEOSTRATIS — From Senegal to the world.": "NEOSTRATIS — Du Sénégal vers le monde.",
    "Think strategically · Build intelligently · Create boldly · Transform continuously": "Penser stratégiquement · Construire intelligemment · Créer avec audace · Transformer en continu",
    "Project preview": "Aperçu du projet",
    "Close": "Fermer",
    "Previous project": "Projet précédent",
    "Next project": "Projet suivant",
    "NEOSTRATIS 3D animation": "Animation 3D NEOSTRATIS",
    "Switch to dark mode": "Activer le mode sombre",
    "Switch to light mode": "Activer le mode clair",
    "Back to top": "Retour en haut",
    "Skip to content": "Aller au contenu",
    "Live": "En ligne"
  };
  var META_FR = "NEOSTRATIS est une entreprise technologique et d’innovation pluridisciplinaire née au Sénégal — logiciel, stratégie, communication créative et recherche. Innover. Connecter. Avancer.";
  var metaDesc = document.querySelector('meta[name="description"]');
  var META_EN = metaDesc ? metaDesc.getAttribute("content") : "";

  function norm(s) { return s.replace(/\s+/g, " ").trim(); }
  var SKIP_SEL = "#srLabel,#srIndex,#quoteCount,#copyText,#copyTextFooter,#year,#srToggle,.odo-strip,.lang-switch,h2,.chat-widget";
  var textItems = [];
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: function (n) {
      if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      var p = n.parentElement;
      if (!p || p.closest("script,style,textarea,[data-i18n-skip]," + SKIP_SEL)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  while (walker.nextNode()) {
    var rawNode = walker.currentNode;
    var m = rawNode.nodeValue.match(/^(\s*)([\s\S]*?)(\s*)$/);
    var key = norm(m[2]);
    if (key) textItems.push({ node: rawNode, lead: m[1], trail: m[3], en: key });
  }
  var attrItems = [];
  document.querySelectorAll("[placeholder],[aria-label],[alt],[title]").forEach(function (el) {
    if (el.closest(SKIP_SEL) || el.id === "srToggle") return;
    ["placeholder", "aria-label", "alt", "title"].forEach(function (attr) {
      var v = el.getAttribute(attr);
      if (v) attrItems.push({ el: el, attr: attr, en: norm(v) });
    });
  });

  function setLanguage(lang) {
    currentLang = (lang === "fr") ? "fr" : "en";
    try { localStorage.setItem("neo-lang", currentLang); } catch (e) {}
    document.documentElement.lang = currentLang;
    document.title = currentLang === "fr"
      ? "NEOSTRATIS — Innover. Connecter. Avancer."
      : "NEOSTRATIS — Beyond Ideas. Into Impact.";
    if (metaDesc) metaDesc.setAttribute("content", currentLang === "fr" ? META_FR : META_EN);
    textItems.forEach(function (it) {
      var val = currentLang === "fr"
        ? (Object.prototype.hasOwnProperty.call(FR, it.en) ? FR[it.en] : it.en)
        : it.en;
      it.node.nodeValue = it.lead + val + it.trail;
    });
    attrItems.forEach(function (it) {
      var val = currentLang === "fr"
        ? (Object.prototype.hasOwnProperty.call(FR, it.en) ? FR[it.en] : it.en)
        : it.en;
      it.el.setAttribute(it.attr, val);
    });
    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      var on = b.getAttribute("data-set-lang") === currentLang;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    srLabel.textContent = currentLang === "fr"
      ? "NEOSTRATIS — animation 3D de marque"
      : "NEOSTRATIS — 3D brand animation";
    srAria();
    refreshThemeLabel();
    refreshHeadings();
    refreshChatChrome();
    refreshLightboxCaption();
    refreshCardLabels();
  }
  document.querySelectorAll("[data-set-lang]").forEach(function (b) {
    b.addEventListener("click", function () { setLanguage(b.getAttribute("data-set-lang")); });
  });
  setLanguage(detectInitialLang());
})();
