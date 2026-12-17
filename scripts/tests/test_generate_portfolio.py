"""Unit tests for the portfolio generator's pure (no-network) logic.

Run from the repo root: python -m pytest -q scripts/tests
"""

import io
import json
import sys
import time
import urllib.error

import scripts.generate_portfolio as gp
from scripts.generate_portfolio import (
    merge_project,
    pages_url,
    resolve_site_url,
    render_readme_block,
    render_portfolio_data_yaml,
    build_portfolio_data,
    splice_readme,
    _strip_volatile,
    README_BEGIN,
    README_END,
)


def test_pages_url_prefers_homepage():
    assert pages_url('bamr87', 'foo', {'homepage': 'https://example.com'}) == 'https://example.com'
    # bare domain gets https:// prefix
    assert pages_url('bamr87', 'foo', {'homepage': 'example.com'}) == 'https://example.com'


def test_pages_url_falls_back_to_github_pages():
    assert pages_url('bamr87', 'proj', {'has_pages': True}) == 'https://bamr87.github.io/proj/'
    # the user/org site lives at the bare domain, not nested
    assert pages_url('bamr87', 'bamr87.github.io', {'has_pages': True}) == 'https://bamr87.github.io'
    # no homepage and no pages -> no live link
    assert pages_url('bamr87', 'proj', {}) is None


def test_merge_project_blurb_overrides_description():
    entry = {'repo': 'foo', 'featured': True, 'category': 'X', 'blurb': 'curated text'}
    meta = {'description': 'github text', 'stargazers_count': 5, 'language': 'Python'}
    p = merge_project('bamr87', entry, meta)
    assert p['description'] == 'curated text'   # blurb wins
    assert p['stars'] == 5 and p['language'] == 'Python' and p['featured'] is True


def test_merge_project_handles_missing_metadata():
    # A repo that failed to fetch (meta=None) still renders from registry data.
    p = merge_project('bamr87', {'repo': 'foo'}, None)
    assert p['repo'] == 'foo' and p['stars'] == 0 and p['featured'] is False
    assert p['repo_url'] == 'https://github.com/bamr87/foo'


def test_render_readme_block_only_includes_featured():
    projects = [
        merge_project('bamr87', {'repo': 'feat', 'featured': True, 'blurb': 'A'}, {}),
        merge_project('bamr87', {'repo': 'plain', 'blurb': 'B'}, {}),
    ]
    block = render_readme_block(projects)
    assert README_BEGIN in block and README_END in block
    assert 'feat' in block and 'plain' not in block


def test_splice_readme_replaces_existing_span():
    readme = f"intro\n{README_BEGIN}\nOLD\n{README_END}\noutro"
    out = splice_readme(readme, f"{README_BEGIN}\nNEW\n{README_END}")
    assert 'OLD' not in out and 'NEW' in out
    assert out.startswith('intro') and out.endswith('outro')


def test_splice_readme_appends_when_no_span():
    out = splice_readme('just intro', f"{README_BEGIN}\nNEW\n{README_END}")
    assert 'just intro' in out and 'NEW' in out and '## Portfolio' in out


def test_live_url_override():
    meta = {'has_pages': True}  # would normally auto-derive a Pages URL
    # explicit false/none suppresses the Live link (e.g. a dead custom domain)
    assert resolve_site_url('bamr87', 'foo', {'repo': 'foo', 'live_url': False}, meta) is None
    assert resolve_site_url('bamr87', 'foo', {'repo': 'foo', 'live_url': 'none'}, meta) is None
    # a string repoints the Live link
    assert resolve_site_url('bamr87', 'foo', {'repo': 'foo', 'live_url': 'https://x.io'}, meta) == 'https://x.io'
    # key absent -> auto-derive
    assert resolve_site_url('bamr87', 'foo', {'repo': 'foo'}, meta) == 'https://bamr87.github.io/foo/'


def test_readme_block_table_has_blank_line_before_it():
    # A table directly under the HTML comment is read as a paragraph by some renderers,
    # which then show raw '| ... |' pipes. Guard against regression.
    projects = [merge_project('bamr87', {'repo': 'feat', 'featured': True, 'blurb': 'A'}, {})]
    block = render_readme_block(projects)
    lines = block.splitlines()
    header_idx = next(i for i, l in enumerate(lines) if l.startswith('| Project'))
    assert lines[header_idx - 1] == '', "table header must be preceded by a blank line"


def _fake_api(monkeypatch, repos):
    """Serve `repos` ({'owner/repo': meta}) from a fake GitHub API; anything else is HTTP 429."""
    def urlopen(req, timeout=None):
        path = req.full_url.split('api.github.com/', 1)[1]
        if path.startswith('users/'):
            return io.BytesIO(json.dumps({'public_repos': 48, 'followers': 1}).encode())
        key = path[len('repos/'):]
        if key in repos:
            return io.BytesIO(json.dumps(repos[key]).encode())
        raise urllib.error.HTTPError(req.full_url, 429, 'Too Many Requests', {'Retry-After': '0'}, None)
    monkeypatch.setattr(gp.urllib.request, 'urlopen', urlopen)
    monkeypatch.setattr(time, 'sleep', lambda s: None)


def _sandbox(monkeypatch, tmp_path, repos):
    registry = tmp_path / 'projects.yml'
    registry.write_text('owner: bamr87\nprojects:\n' + ''.join(f'  - repo: {r}\n' for r in repos))
    outputs = {}
    for name, attr in (('README.md', 'README_FILE'), ('portfolio.yml', 'PORTFOLIO_DATA')):
        f = tmp_path / name
        f.write_text(f'GOOD {name}\n')
        monkeypatch.setattr(gp, attr, str(f))
        outputs[name] = f
    monkeypatch.setattr(gp, 'REGISTRY_FILE', str(registry))
    monkeypatch.setattr(sys, 'argv', ['generate_portfolio.py', '--token', 'x'])
    return outputs


def test_rate_limited_fetch_exits_nonzero_without_writing(monkeypatch, tmp_path, capsys):
    outputs = _sandbox(monkeypatch, tmp_path, ['ok', 'limited'])
    _fake_api(monkeypatch, {'bamr87/ok': {'html_url': 'https://github.com/bamr87/ok', 'full_name': 'bamr87/ok'}})
    assert gp.main() != 0
    for name, f in outputs.items():
        assert f.read_text() == f'GOOD {name}\n', f'{name} was overwritten by a degraded run'
    err = capsys.readouterr().err
    assert 'bamr87/limited -> HTTP 429' in err and 'nothing written' in err


def test_moved_repo_warns_and_uses_resolved_full_name(monkeypatch, tmp_path, capsys):
    _sandbox(monkeypatch, tmp_path, ['csv-vscoode'])
    _fake_api(monkeypatch, {'bamr87/csv-vscoode': {
        'html_url': 'https://github.com/bash-365/csv-vscoode', 'full_name': 'bash-365/csv-vscoode'}})
    out = gp.build('bamr87', 'x', gp.load_registry(gp.REGISTRY_FILE))
    err = capsys.readouterr().err
    assert 'warn:' in err
    assert 'https://github.com/bamr87/csv-vscoode' in err and 'https://github.com/bash-365/csv-vscoode' in err
    assert 'github.com/bamr87/csv-vscoode' not in out['data_yaml']
    assert 'https://github.com/bash-365/csv-vscoode' in out['data_yaml']
    assert 'page' not in out  # the generated portfolio page went with the Jekyll site (ADR 0002)
    assert out['failed'] == []


def test_strip_volatile_ignores_timestamps():
    a = render_portfolio_data_yaml(build_portfolio_data('bamr87', [], None, '2026-01-01T00:00:00Z'))
    b = render_portfolio_data_yaml(build_portfolio_data('bamr87', [], None, '2099-12-31T23:59:59Z'))
    assert a != b                                   # timestamps differ
    assert _strip_volatile(a) == _strip_volatile(b)  # ...but substance is identical


def test_readme_block_links_the_live_projects_page():
    block = render_readme_block([merge_project('bamr87', {'repo': 'feat', 'featured': True, 'blurb': 'A'}, {})])
    assert 'https://bamr87.github.io/projects/' in block
    assert '/about/portfolio/' not in block
