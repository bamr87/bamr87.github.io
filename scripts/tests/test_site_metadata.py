"""Site identity, author and date metadata checks (no network, no build).

The site's settings are in _data/site.yml (ADR 0002 moved them out of the Jekyll
_config.yml). How addresses, redirects and feeds are built is tested where they are
built: scripts/site/site.test.mjs.

Run from the repo root: python -m pytest -q scripts/tests
"""

import re
from datetime import datetime, timezone
from pathlib import Path

import yaml

from scripts.generate_features_index import build_markdown

ROOT = Path(__file__).resolve().parents[2]
PAGES = ROOT / "pages"
SITE = yaml.safe_load((ROOT / "_data/site.yml").read_text(encoding="utf-8"))
FM = re.compile(r"\A---\s*\n(.*?\n)---\s*(?:\n|\Z)", re.S)
# Posts that once carried a copied template date; their old URLs must keep resolving.
REDATED_POSTS = [
    "2024-03-06-auto-hide-nav-bar.md",
    "2024-04-02-dockering-your-it-journey.md",
    "2024-04-13-sec's-edgar-database.md",
    "2024-10-07-django-on-aws-lambda.md",
    "2024-10-14-aws-database-setup-for-django-lambda-functions.md",
    "2024-10-14-deploy-django-on-aws-lambda-with-sam-a-stepby-step-guide.md",
]


def _front_matter():
    for p in sorted(PAGES.rglob("*")):
        if p.suffix in (".md", ".html", ".markdown") and p.is_file():
            m = FM.match(p.read_text(encoding="utf-8"))
            if m:
                yield p, m.group(1)


def _day(value):
    value = str(value).strip().strip("'\"")
    return datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(timezone.utc).date()


def test_site_identity_is_not_placeholder():
    assert SITE["title"] == "Amr Abdel-Motaleb"
    assert SITE["url"] == "https://bamr87.github.io"
    assert SITE["repository"] == "bamr87/bamr87.github.io"
    assert "localhost" not in SITE["description"] and len(SITE["description"]) > 60


def test_logo_is_a_square_headshot_not_the_triangle():
    logo = SITE["logo"].strip()
    assert logo != "/assets/images/gravatar-small.png"
    png = (ROOT / logo.lstrip("/")).read_bytes()
    # The header draws the logo in a 30x30 box: it must be square and big enough for 2x screens.
    assert png[:8] == b"\x89PNG\r\n\x1a\n"
    width, height = int.from_bytes(png[16:20], "big"), int.from_bytes(png[20:24], "big")
    assert width == height >= 60


def test_home_title_fits_in_60_chars():
    # Search results cut a title at about 60 characters. The home page's is index.html's.
    title = re.search(r"<title>(.*?)</title>", (ROOT / "index.html").read_text(encoding="utf-8")).group(1)
    assert title.startswith(SITE["title"])
    assert len(title.replace("&amp;", "&")) <= 60


def test_every_author_is_the_bamr87_key():
    values = {re.search(r"(?m)^author\s*:(.*)$", fm).group(1).strip()
              for _, fm in _front_matter() if re.search(r"(?m)^author\s*:", fm)}
    assert values == {"bamr87"}
    assert yaml.safe_load((ROOT / "_data/authors.yml").read_text(encoding="utf-8"))["bamr87"]["name"] == "Amr Abdel-Motaleb"
    assert SITE["author"] == "bamr87", "missing site-wide author default"


def test_redated_posts_use_filename_date_and_redirect_old_url():
    for name in REDATED_POSTS:
        fm = yaml.safe_load(FM.match((PAGES / "_posts" / name).read_text(encoding="utf-8")).group(1))
        assert "date" not in fm, name
        assert any(u.startswith("/posts/2019/08/22/") for u in fm["redirect_from"]), name


def test_collection_docs_are_never_published_after_their_update():
    inverted = []
    for p, fm_text in _front_matter():
        rel = p.relative_to(PAGES)
        if p.name.startswith("_"):
            continue
        fm = yaml.safe_load(fm_text) or {}
        if fm.get("date") and fm.get("lastmod") and _day(fm["date"]) > _day(fm["lastmod"]):
            inverted.append(str(rel))
    assert inverted == []


def test_every_post_file_is_named_by_its_date():
    # A post is YYYY-MM-DD-title.md. The files listed here predate the rule and were never
    # published (docs/CONTENT.md); nothing new may join them.
    undated = sorted(str(p.relative_to(PAGES / "_posts")) for p in (PAGES / "_posts").rglob("*.md")
                     if not re.match(r"\d{4}-\d{2}-\d{2}-", p.name))
    assert undated == [
        "bash-scripting.md",
        "gpt/chat_2023_12_14_22_02_47.md",
        "gpt/dynamic-sidebar-tree.md",
        "groking-about-it-journey.dev.md",
    ]


def test_generated_pages_carry_a_fixed_date():
    fm = yaml.safe_load(FM.match(build_markdown([])).group(1))
    assert _day(fm["date"]) <= _day(fm["lastmod"])


def test_favicon_ico_exists():
    assert (ROOT / "public/favicon.ico").read_bytes()[:4] == b"\x00\x00\x01\x00"


def test_feed_id_posts_are_renamed():
    # A post's address is derived from its file name, so the name must already look like the slug.
    posts = PAGES / "_posts"
    assert (posts / "2024-05-22-threat-of-women.md").exists()
    assert not (posts / "2024-05-22-Threat-of-women.md").exists()
    renamed = posts / "2024-06-18-aquaaids-devastating-desert-mission.md"
    assert "/posts/2024/06/18/aquaaid-s-devastating-desert-mission/" in yaml.safe_load(
        FM.match(renamed.read_text(encoding="utf-8")).group(1))["redirect_from"]


def test_no_jekyll_scaffolding_returns():
    # ADR 0002: the site is built by Vite. These files would make GitHub's Jekyll pipeline, or a
    # contributor, believe otherwise.
    for name in ("_config.yml", "_config_dev.yml", "Gemfile", "_includes", "_layouts"):
        assert not (ROOT / name).exists(), name


def test_generated_data_is_present_and_carries_no_phone_number():
    import json
    resume = json.loads((ROOT / "_data/resume.json").read_text(encoding="utf-8"))
    assert "phone" not in resume["personalInfo"]
    fleet = json.loads((ROOT / "_data/fleet.json").read_text(encoding="utf-8"))
    assert fleet["schema"] == "portfolio-fleet/v1" and len(fleet["projects"]) > 30
