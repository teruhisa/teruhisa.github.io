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
            <a href="#archive" data-section="archive">Archive</a>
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
              ${projects.map((p, i) => `<a href="#${esc(p.id)}">0${i + 1} ${esc(p.navLabel || p.name)}</a>`).join("")}
              <a href="#about">About ↓</a>
            </div>
          </div>
        </section>

        <main id="works">
          ${projects.map((p, i) => `
            <article class="spread ${i % 2 === 1 ? "flip" : ""}" id="${esc(p.id)}">
              <div class="spread-copy">
                <div class="spread-num">No. 0${i + 1} — ${esc(p.category)}</div>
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
                    <img src="${esc(p.image)}" alt="${esc(p.imageAlt || p.name)}" loading="${i === 0 ? "eager" : "lazy"}" />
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
          </div>

          <div id="archive" style="scroll-margin-top:84px;">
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

    if ("IntersectionObserver" in window && sections.length) {
      const obs = new IntersectionObserver(
        entries => {
          const visible = entries
            .filter(e => e.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
          if (!visible) return;
          navLinks.forEach(a => a.classList.toggle("active", a.dataset.section === visible.target.id));
        },
        { rootMargin: "-20% 0px -60% 0px", threshold: [0.1, 0.35, 0.6] }
      );
      sections.forEach(s => obs.observe(s));
    }
  }

  try {
    const res = await fetch("./projects.json", { cache: "no-cache" });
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
