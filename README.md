# teruhisa.github.io

Personal project showcase and profile page for **Teruhisa Haruguchi** — hosted on GitHub Pages at **https://teruhisa.github.io/**.

## Architecture
- **Zero-build static site** (`index.html`, `styles.css`, `app.js`, `projects.json`, `assets/`).
- Editorial Magazine layout in **Warm Obsidian & Champagne** (`#141413` / `#1c1b19` / `#f4f1ea` / `#d6a45c`) with sticky section jump-links and smart media framing.

## Adding a Project
1. Drop a screenshot or hero image into `assets/`.
2. Append a project object to `projects` in `projects.json`.
3. Run tests and push:
   ```bash
   python3 tests/test_site.py
   ```

## Local Preview
```bash
python3 -m http.server 8000
```
