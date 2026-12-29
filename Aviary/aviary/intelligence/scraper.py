import logging
import re
import urllib.parse
from dataclasses import dataclass, field
from typing import Optional, List, Dict
import httpx
from bs4 import BeautifulSoup

from aviary.config import CRAWLER_API_KEY, CRAWLER_API_URL

logger = logging.getLogger("aviary.scraper")

@dataclass
class CompanyIntel:
    url: str
    domain: str
    title: str = ""
    description: str = ""
    markdown_content: str = ""
    summary: str = ""
    tech_stack: List[str] = field(default_factory=list)
    offerings: List[str] = field(default_factory=list)
    signals: List[str] = field(default_factory=list)
    emails_found: List[str] = field(default_factory=list)
    source: str = "aviary_crawler"
    ok: bool = True
    error: str = ""
    warnings: List[str] = field(default_factory=list)

class WebIntelligence:
    def __init__(self, api_key: str = CRAWLER_API_KEY, api_url: str = CRAWLER_API_URL):
        self.api_key = api_key
        self.api_url = api_url
        self.crawler_client = None
        if self.api_key:
            try:
                from firecrawl import Firecrawl
                self.crawler_client = Firecrawl(api_key=self.api_key, api_url=self.api_url)
            except Exception:
                self.crawler_client = None

    def analyze(self, url: str) -> CompanyIntel:
        if not url.startswith("http://") and not url.startswith("https://"):
            url = f"https://{url}"

        parsed = urllib.parse.urlparse(url)
        domain = parsed.netloc.lower().replace("www.", "")

        warnings: List[str] = []

        # Try API crawler if key is provided
        if self.crawler_client:
            try:
                data = self.crawler_client.scrape(url, formats=["markdown"])
                md = ""
                meta = {}
                if isinstance(data, dict):
                    md = data.get("markdown", "")
                    meta = data.get("metadata", {})
                elif hasattr(data, "markdown"):
                    md = data.markdown or ""
                    meta = getattr(data, "metadata", {}) or {}

                title = meta.get("title", "") if isinstance(meta, dict) else ""
                desc = meta.get("description", "") if isinstance(meta, dict) else ""

                return self._extract_insights(domain, url, title, desc, md, source="aviary_cloud_crawler", warnings=warnings)
            except Exception as exc:
                msg = f"cloud_crawler_failed: {exc}"
                logger.warning("Cloud crawler failed for %s: %s", url, exc)
                warnings.append(msg)

        # Local Headless Playwright / HTTPX Engine
        return self._scrape_local(url, domain, warnings=warnings)

    def _scrape_local(self, url: str, domain: str, warnings: Optional[List[str]] = None) -> CompanyIntel:
        html = ""
        warnings = list(warnings or [])
        errors: List[str] = []

        try:
            headers = {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
            }
            with httpx.Client(timeout=10.0, follow_redirects=True, headers=headers) as client:
                resp = client.get(url)
                if resp.status_code == 200:
                    html = resp.text
                else:
                    msg = f"httpx_status_{resp.status_code}"
                    logger.warning("HTTPX returned %s for %s", resp.status_code, url)
                    errors.append(msg)
        except Exception as exc:
            msg = f"httpx_failed: {exc}"
            logger.warning("HTTPX scrape failed for %s: %s", url, exc)
            errors.append(msg)

        if not html:
            try:
                from playwright.sync_api import sync_playwright
                with sync_playwright() as p:
                    browser = p.chromium.launch(headless=True)
                    page = browser.new_page()
                    page.goto(url, timeout=15000, wait_until="domcontentloaded")
                    html = page.content()
                    browser.close()
            except Exception as exc:
                msg = f"playwright_failed: {exc}"
                logger.warning("Playwright scrape failed for %s: %s", url, exc)
                errors.append(msg)

        if not html:
            combined_error = "; ".join(errors) or "empty_response"
            return CompanyIntel(
                url=url,
                domain=domain,
                title=domain,
                description="",
                summary=f"Scrape failed for {domain}: {combined_error}",
                source="scrape_failed",
                ok=False,
                error=combined_error,
                warnings=warnings + errors,
            )

        soup = BeautifulSoup(html, "html.parser")

        title = ""
        if soup.title and soup.title.string:
            title = soup.title.string.strip()

        desc = ""
        meta_desc = soup.find("meta", attrs={"name": "description"}) or soup.find("meta", attrs={"property": "og:description"})
        if meta_desc and meta_desc.get("content"):
            desc = meta_desc["content"].strip()

        tech_stack = []
        html_lower = html.lower()
        tech_indicators = {
            "Shopify": "shopify",
            "WordPress": "wp-content",
            "Next.js": "_next",
            "React": "react",
            "HubSpot": "hs-scripts.com",
            "Google Analytics": "google-analytics.com",
            "Google Tag Manager": "googletagmanager.com",
            "Stripe": "js.stripe.com",
            "Intercom": "widget.intercom.io",
            "Segment": "cdn.segment.com",
            "Klaviyo": "klaviyo.com",
            "TailwindCSS": "tailwind"
        }
        for tech, needle in tech_indicators.items():
            if needle in html_lower:
                tech_stack.append(tech)

        emails = list(set(re.findall(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', html)))
        filtered_emails = [e for e in emails if not e.endswith((".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp"))]

        headings = []
        for h in soup.find_all(["h1", "h2", "h3"]):
            text = h.get_text(strip=True)
            if text and len(text) > 3 and text not in headings:
                headings.append(text)

        for tag in soup(["script", "style", "nav", "footer", "noscript", "svg"]):
            tag.decompose()

        body_text = soup.get_text(separator="\n", strip=True)
        cleaned_lines = [line.strip() for line in body_text.splitlines() if line.strip()]
        cleaned_content = "\n".join(cleaned_lines[:150])

        md = f"# {title or domain}\n\n"
        if desc:
            md += f"> {desc}\n\n"
        if headings:
            md += "## Key Sections\n" + "\n".join(f"- {h}" for h in headings[:8]) + "\n\n"
        md += "## Content Overview\n" + cleaned_content[:3000]

        return self._extract_insights(domain, url, title, desc, md, tech_stack, filtered_emails, source="aviary_local_crawler", warnings=warnings + errors)

    def _extract_insights(self, domain: str, url: str, title: str, desc: str, md: str,
                          tech_stack: List[str] = None, emails: List[str] = None, source: str = "aviary_crawler",
                          warnings: Optional[List[str]] = None) -> CompanyIntel:
        tech_stack = tech_stack or []
        emails = emails or []
        warnings = warnings or []

        offerings = []
        for line in md.splitlines():
            if line.startswith("- ") or line.startswith("* "):
                clean_item = line[2:].strip()
                if 5 < len(clean_item) < 80:
                    offerings.append(clean_item)

        signals = []
        if tech_stack:
            signals.append(f"Detected Tech: {', '.join(tech_stack)}")
        if desc:
            signals.append(f"Value Proposition: {desc[:120]}")

        summary = f"{title or domain}. {desc or ''}".strip()

        return CompanyIntel(
            url=url,
            domain=domain,
            title=title,
            description=desc,
            markdown_content=md,
            summary=summary,
            tech_stack=tech_stack,
            offerings=offerings[:6],
            signals=signals,
            emails_found=emails[:5],
            source=source,
            ok=True,
            error="",
            warnings=warnings,
        )
