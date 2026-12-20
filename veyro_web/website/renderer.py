import re
from datetime import datetime
from pathlib import Path
from xml.sax.saxutils import escape

import frappe
from frappe.utils import get_url
from frappe.website.page_renderers.base_renderer import BaseRenderer

# Pre-rendered pages written by `npm run build` in frontend/
BUILD_DIR = (Path(__file__).parent.parent / "public" / "frontend").resolve()

# The app with an empty page, for products and categories added since the last build
SHELL_FILE = BUILD_DIR / "_shell.html"

# Pages that are rendered in the browser when there's no pre-rendered file: (route prefix, DocType)
DYNAMIC_ROUTES = {
	"products": ("Shoe Product", {"is_published": 1}),
	"shop": ("Product Category", {"enabled": 1}),
}
SLUG = re.compile(r"^[\w-]+$")

# Photos in a pre-rendered page (Frappe public files) and the noindex tag
PAGE_IMAGE = re.compile(r'<img[^>]*?\ssrc="(/files/[^"]+)"')
NOINDEX = re.compile(r'<meta[^>]+name="robots"[^>]+noindex')


class VueSiteRenderer(BaseRenderer):
	"""Serve the Vue site's pre-rendered HTML as-is, ahead of Frappe's own pages.

	Frappe's www/ pages go through Jinja, which would mangle the built HTML,
	so matching pages are returned untouched. A product or category page that
	wasn't pre-rendered (added after the last build) gets the app shell, which
	renders it in the browser, so new products don't need a rebuild. Anything
	else (/app, /desk, /login, /api, /files, ...) falls through to Frappe.
	"""

	def __init__(self, path=None, http_status_code=None):
		super().__init__(path=path, http_status_code=http_status_code)
		self.is_shell = False
		self.file_path = self.get_file_path()

	def get_request_path(self):
		# Use the raw request path: for "/" Frappe has already swapped the
		# endpoint for its own home page (e.g. "login")
		request = getattr(frappe.local, "request", None)
		return request.path.strip("/ ") if request else (self.path or "").strip("/ ")

	def get_file_path(self):
		request_path = self.get_request_path()

		if not request_path:
			candidates = [BUILD_DIR / "index.html"]
		else:
			candidates = [BUILD_DIR / f"{request_path}.html", BUILD_DIR / request_path / "index.html"]

		for candidate in candidates:
			resolved = candidate.resolve()
			if resolved.is_relative_to(BUILD_DIR) and resolved.is_file() and resolved != SHELL_FILE:
				self.path = request_path or "index"
				return resolved

		if self.is_dynamic_route(request_path) and SHELL_FILE.is_file():
			self.path = request_path
			self.is_shell = True
			return SHELL_FILE

		return None

	def is_dynamic_route(self, request_path):
		parts = request_path.split("/")
		return len(parts) == 2 and parts[0] in DYNAMIC_ROUTES and bool(SLUG.match(parts[1]))

	def record_exists(self):
		"""Whether the product or category in the URL is live, so missing ones return a real 404."""
		prefix, slug = self.path.split("/")
		doctype, filters = DYNAMIC_ROUTES[prefix]
		try:
			return bool(frappe.db.exists(doctype, {"slug": slug, **filters}))
		except Exception:
			# Backend not migrated yet: let the app decide
			return True

	def can_render(self):
		return self.file_path is not None

	def render(self):
		html = self.file_path.read_text(encoding="utf-8")
		if self.is_shell:
			# Never cache the shell under a product URL: the page may be pre-rendered after the next build
			status = 200 if self.record_exists() else 404
			return self.build_response(html, http_status_code=status, headers={"Cache-Control": "no-cache"})

		return self.build_response(html)


class SeoFilesRenderer(BaseRenderer):
	"""Serve sitemap.xml, robots.txt and favicon.ico for the Vue site.

	Frappe's own sitemap only lists www/ pages and published DocTypes, so it
	can't see the pre-rendered Vue pages. URLs use the site's domain at request
	time, so they stay correct across environments without a rebuild.
	Browsers and Google ask for /favicon.ico at the root, whatever the page says.
	"""

	def can_render(self):
		return self.path in ("sitemap.xml", "robots.txt", "favicon.ico")

	def render(self):
		if self.path == "favicon.ico":
			return self.build_response(
				(BUILD_DIR / "favicon.ico").read_bytes(),
				headers={"Cache-Control": "public, max-age=86400"},
			)

		content = self.get_sitemap() if self.path == "sitemap.xml" else self.get_robots()
		return self.build_response(content)

	def get_sitemap(self):
		urls = {}
		for page in sorted(BUILD_DIR.rglob("*.html")):
			if page.name.startswith("_"):
				continue

			html = page.read_text(encoding="utf-8")
			if NOINDEX.search(html):
				continue

			route = page.relative_to(BUILD_DIR).with_suffix("").as_posix()
			route = "/" if route == "index" else f"/{route.removesuffix('/index')}"
			lastmod = datetime.fromtimestamp(page.stat().st_mtime).strftime("%Y-%m-%d")
			# Photos on the page, so they can appear in Google Images
			images = "".join(
				f"\n\t\t<image:image><image:loc>{escape(get_url(src))}</image:loc></image:image>"
				for src in dict.fromkeys(PAGE_IMAGE.findall(html))
			)
			urls[route] = (
				f"\t<url>\n\t\t<loc>{escape(get_url(route))}</loc>\n\t\t<lastmod>{lastmod}</lastmod>{images}\n\t</url>"
			)

		# Products and categories published since the last build
		for route, modified in self.get_live_routes():
			if route not in urls:
				urls[route] = (
					f"\t<url>\n\t\t<loc>{escape(get_url(route))}</loc>\n\t\t<lastmod>{modified}</lastmod>\n\t</url>"
				)

		return (
			'<?xml version="1.0" encoding="UTF-8"?>\n'
			'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
			'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
			+ "\n".join(urls.values())
			+ "\n</urlset>\n"
		)

	def get_live_routes(self):
		routes = []
		for prefix, (doctype, filters) in DYNAMIC_ROUTES.items():
			try:
				records = frappe.get_all(doctype, filters=filters, fields=["slug", "modified"])
			except Exception:
				# Backend not migrated yet
				continue
			routes.extend(
				(f"/{prefix}/{record.slug}", record.modified.strftime("%Y-%m-%d"))
				for record in records
				if record.slug and SLUG.match(record.slug)
			)
		return routes

	def get_robots(self):
		# Rules entered in Website Settings take priority
		if custom := frappe.db.get_single_value("Website Settings", "robots_txt"):
			return custom

		return "\n".join(
			[
				"User-agent: *",
				"Disallow: /desk",
				"Disallow: /app",
				"Disallow: /api/",
				"Disallow: /login",
				"Disallow: /cart",
				"Disallow: /checkout",
				"",
				f"Sitemap: {get_url('/sitemap.xml')}",
				"",
			]
		)
