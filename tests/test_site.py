#!/usr/bin/env python3
"""Ephemeral loopback verification suite for teruhisa.github.io."""

from __future__ import annotations

import json
import threading
import unittest
import urllib.request
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args) -> None:
        pass


class ProductionSiteTests(unittest.TestCase):
    def setUp(self) -> None:
        handler = partial(QuietHandler, directory=str(ROOT))
        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        self.port = self.httpd.server_address[1]
        self.thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self) -> None:
        self.httpd.shutdown()
        self.httpd.server_close()

    def _url(self, path: str) -> str:
        return f"http://127.0.0.1:{self.port}/{path.lstrip('/')}"

    def test_projects_json_contract(self) -> None:
        with urllib.request.urlopen(self._url("/projects.json")) as resp:
            self.assertEqual(resp.status, 200)
            raw = resp.read().decode("utf-8")

        self.assertNotIn("Team Lead", raw)
        self.assertNotIn("Senior SWE", raw)
        self.assertNotIn("linkedinNote", raw)

        data = json.loads(raw)
        person = data["person"]
        self.assertEqual(person["name"], "Teruhisa Haruguchi")
        self.assertEqual(person["linkedinUrl"], "https://www.linkedin.com/in/teruhisa-haruguchi-4b9bb5b/")
        self.assertEqual(person["githubUrl"], "https://github.com/teruhisa")
        self.assertIn("Senior Staff Software Engineer", person["experience"][0]["role"])
        self.assertTrue(person.get("publications"))
        self.assertEqual(person["publications"][0]["url"], "https://www.tdcommons.org/dpubs_series/11462/")

        ids = [p["id"] for p in data["projects"]]
        self.assertEqual(ids, ["kazoku-kanjistep", "skyline-flight-tracker", "carddock", "blueflip"])

        for project in data["projects"]:
            for key in ("id", "navLabel", "name", "image", "summary", "whyBuilt", "primaryUrl", "repoUrl"):
                self.assertTrue(project.get(key), f"Missing {key} on {project['id']}")
            asset_path = ROOT / project["image"]
            self.assertTrue(asset_path.is_file(), f"Missing asset file: {asset_path}")
            with urllib.request.urlopen(self._url(project["image"])) as img_resp:
                self.assertEqual(img_resp.status, 200)
                self.assertGreater(len(img_resp.read()), 10_000)

    def test_static_pages_and_theme_tokens(self) -> None:
        with urllib.request.urlopen(self._url("/")) as resp:
            self.assertEqual(resp.status, 200)
            html = resp.read().decode("utf-8")
            self.assertIn("Teruhisa Haruguchi", html)
            self.assertIn("styles.css", html)
            self.assertIn("app.js", html)
            self.assertIn("assets/kazoku-kanjistep-hero.jpg", html)

        with urllib.request.urlopen(self._url("/styles.css")) as resp:
            self.assertEqual(resp.status, 200)
            css = resp.read().decode("utf-8")
            for token in ("#141413", "#1c1b19", "#f4f1ea", "#d6a45c", "scroll-margin-top"):
                self.assertIn(token, css)

        with urllib.request.urlopen(self._url("/app.js")) as resp:
            self.assertEqual(resp.status, 200)
            js = resp.read().decode("utf-8")
            for marker in (
                "section-nav",
                "IntersectionObserver",
                "LinkedIn Profile",
                "./projects.json",
                "event.preventDefault()",
                "history.replaceState",
                "scrollToSection",
            ):
                self.assertIn(marker, js)
            self.assertNotIn('data-section="archive"', js)
            self.assertNotIn("No. 0", js)

        for extra in ("/404.html", "/assets/favicon.svg"):
            with urllib.request.urlopen(self._url(extra)) as resp:
                self.assertEqual(resp.status, 200)


if __name__ == "__main__":
    unittest.main(verbosity=2)
