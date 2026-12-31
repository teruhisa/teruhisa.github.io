(async function () {
  const root = document.getElementById("app");

  function esc(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function render(data) {
    const { person, projects, archive } = data;

    root.innerHTML = `
      <header class="site-header">
        <div class="header-inner">
          <a class="masthead" href="#top">${esc(person.name)}</a>
          <nav class="section-nav" aria-label="Jump to section">
            ${projects.map(p => `<a href="#${esc(p.id)}" data-section="${esc(p.id)}">${esc(p.navLabel || p.name)}</a>`).join("")}
            <a href="#about" data-section="about">About</a>
          </nav>
          <div class="ext-nav">
            <a href="${esc(person.githubUrl)}" target="_blank" rel="noreferrer">GitHub ↗</a>
            <a href="${esc(person.linkedinUrl)}" target="_blank" rel="noreferrer">LinkedIn ↗</a>
          </div>
        </div>
      </header>

      <div class="container" id="top">
        <section class="hero">
          <div>
            <div class="kicker">${esc(person.kicker)}</div>
            <h1>${person.heroTitle}</h1>
          </div>
          <div class="hero-aside">
            <p>${esc(person.intro)}</p>
            <div class="quick-toc" aria-label="Quick section jump">
              ${projects.map(p => `<a href="#${esc(p.id)}">${esc(p.navLabel || p.name)}</a>`).join("")}
              <a href="#about">About ↓</a>
            </div>
          </div>
        </section>

        <main id="works">
          ${projects.map((p, i) => `
            <article class="spread ${i % 2 === 1 ? "flip" : ""}" id="${esc(p.id)}">
              <div class="spread-copy">
                <div class="spread-num">${esc(p.category)}</div>
                <h2>${esc(p.name)}</h2>
                <p class="spread-lead">${esc(p.summary)}</p>
                <blockquote class="spread-why">“${esc(p.whyBuilt)}”</blockquote>
                <div class="highlight-list">
                  ${p.highlights.map(h => `<span class="highlight-chip">${esc(h)}</span>`).join("")}
                </div>
                <div class="spread-links">
                  <a class="link-editorial" href="${esc(p.primaryUrl)}" target="_blank" rel="noreferrer">${esc(p.primaryLabel)} ↗</a>
                  <a class="link-secondary" href="${esc(p.repoUrl)}" target="_blank" rel="noreferrer">Inspect on GitHub</a>
                </div>
              </div>
              <div class="spread-media">
                <figure>
                  <div class="media-stage ${p.frameMode === "contain" ? "contain" : "cover"}">
                    <img src="${esc(p.image)}" alt="${esc(p.imageAlt || p.name)}" decoding="async" />
                  </div>
                  <figcaption>
                    <span>${esc(p.platform)}</span>
                    <span>${p.tags.map(esc).join(" · ")}</span>
                  </figcaption>
                </figure>
              </div>
            </article>
          `).join("")}
        </main>

        <section class="colophon" id="about">
          <div>
            <h3>Experience</h3>
            <ul class="concise-list">
              ${person.experience.map(e => `
                <li><strong>${esc(e.org)}</strong><span class="concise-sub">${esc(e.role)}</span></li>
              `).join("")}
            </ul>
            <div class="profile-links">
              <a href="${esc(person.linkedinUrl)}" target="_blank" rel="noreferrer">LinkedIn Profile ↗</a>
              <a href="${esc(person.githubUrl)}" target="_blank" rel="noreferrer">GitHub Profile ↗</a>
            </div>
          </div>

          <div>
            <h3>Education</h3>
            <ul class="concise-list">
              ${person.education.map(e => `
                <li><strong>${esc(e.school)}</strong><span class="concise-sub">${esc(e.degree)}</span></li>
              `).join("")}
            </ul>
            ${Array.isArray(person.publications) && person.publications.length ? `
              <h3 class="sub-colophon-head">Patent &amp; Publications</h3>
              <ul class="concise-list">
                ${person.publications.map(pub => `
                  <li>
                    <a class="pub-link" href="${esc(pub.url)}" target="_blank" rel="noreferrer">${esc(pub.title)} ↗</a>
                    <span class="concise-sub">${esc(pub.venue)}</span>
                  </li>
                `).join("")}
              </ul>
            ` : ""}
          </div>

          <div id="archive">
            <h3>Earlier Archive</h3>
            <ul class="archive-list">
              ${archive.map(a => `
                <li><a href="${esc(a.url)}" target="_blank" rel="noreferrer">${esc(a.name)}</a> (${esc(a.year)}) — ${esc(a.summary)}</li>
              `).join("")}
            </ul>
          </div>
        </section>

        <footer class="footer-note">
          <span>© 2026 ${esc(person.name)} · ${esc(person.location)}</span>
          <a href="#top">Back to top ↑</a>
        </footer>
      </div>
    `;

    const navLinks = Array.from(document.querySelectorAll(".section-nav a[data-section]"));
    const sections = navLinks.map(a => document.getElementById(a.dataset.section)).filter(Boolean);
    const headerEl = document.querySelector(".site-header");
    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let programmaticScrollUntil = 0;

    function setActiveNav(sectionId) {
      navLinks.forEach(a => a.classList.toggle("active", a.dataset.section === sectionId));
    }

    function scrollToSection(sectionId, { instant = false, updateHash = true } = {}) {
      const behavior = instant || prefersReducedMotion ? "auto" : "smooth";
      if (!sectionId || sectionId === "top") {
        programmaticScrollUntil = Date.now() + 700;
        setActiveNav("");
        window.scrollTo({ top: 0, behavior });
        if (updateHash && window.history && typeof window.history.replaceState === "function") {
          window.history.replaceState(null, "", window.location.pathname + window.location.search);
        }
        return true;
      }

      const target = document.getElementById(sectionId);
      if (!target) return false;

      const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 0;
      const targetTop = Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY - headerHeight));
      programmaticScrollUntil = Date.now() + 800;
      setActiveNav(sectionId);
      window.scrollTo({ top: targetTop, behavior });

      if (updateHash && window.history && typeof window.history.replaceState === "function") {
        window.history.replaceState(null, "", `#${sectionId}`);
      }
      return true;
    }

    // Intercept all in-page shortcut links so mobile browsers never trigger reloads or broken hash jumps.
    root.addEventListener("click", event => {
      const origin = event.target instanceof Element ? event.target : event.target?.parentElement;
      const link = origin ? origin.closest('a[href^="#"]') : null;
      if (!link) return;
      const href = link.getAttribute("href") || "";
      const sectionId = href.slice(1);
      if (!sectionId) return;
      event.preventDefault();
      scrollToSection(sectionId, { instant: false, updateHash: true });
    });

    window.addEventListener("hashchange", () => {
      const id = (window.location.hash || "").slice(1);
      if (id) scrollToSection(id, { instant: false, updateHash: false });
    });

    if (window.location.hash) {
      const initialId = window.location.hash.slice(1);
      requestAnimationFrame(() => scrollToSection(initialId, { instant: true, updateHash: false }));
    }

    if ("IntersectionObserver" in window && sections.length) {
      const obs = new IntersectionObserver(
        entries => {
          if (Date.now() < programmaticScrollUntil) return;
          const visible = entries
            .filter(e => e.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
          if (!visible) return;
          setActiveNav(visible.target.id);
        },
        { rootMargin: "-20% 0px -60% 0px", threshold: [0.1, 0.35, 0.6] }
      );
      sections.forEach(s => obs.observe(s));
    }
  }

  try {
    const res = await fetch("./projects.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    render(data);
  } catch (err) {
    root.innerHTML = `
      <div class="error-state">
        <h1 style="font-family:'Newsreader',Georgia,serif;margin-bottom:8px;">Teruhisa Haruguchi</h1>
        <p style="color:var(--muted);margin-bottom:16px;">Could not load projects catalog right now.</p>
        <a class="link-editorial" href="https://github.com/teruhisa">Visit GitHub Profile ↗</a>
      </div>
    `;
  }
})();
