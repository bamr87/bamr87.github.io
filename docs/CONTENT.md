# Content: collections, addresses and what gets published

> How the Markdown under `pages/` and `docs/` becomes pages: the collections, how an address is formed, what unpublishes a file, how old Jekyll syntax is read, and the content that still needs an owner's decision.

Settings are in [`_data/site.yml`](../_data/site.yml); the compiler is [`scripts/site/lib/content.mjs`](../scripts/site/lib/content.mjs) and [`markdown.mjs`](../scripts/site/lib/markdown.mjs). `npm run build` runs it; `node scripts/site/report.mjs` prints what it found.

## Collections

| Collection | Directory | Address | Notes |
| --- | --- | --- | --- |
| `posts` | `pages/_posts/` | `/posts/YYYY/MM/DD/slug/` | The file name starts with its date. A sub-folder is a category. |
| `notes` | `pages/_notes/` | `/notes/slug/` | Jekyll's `/notes/<path>/<slug>/` redirects here. |
| `notebooks` | `pages/_notebooks/` | `/notebooks/slug/` | The `.ipynb` beside each page is copied as a file. |
| `library` | `pages/_docs/` | `/docs/slug/` | Older how-to material. |
| `about` | `pages/_about/` | `/about/slug/` | `about.md` is the prose on `/about/`. |
| `hobbies` | `pages/_hobbies/` | `/hobbies/slug/` | |
| `repo` | `docs/` | `/docs/<path>/` | This repository's own documentation, published as pages. |

`slug` is the file name in lower case with anything but letters and digits turned into a hyphen. Front matter `permalink:` overrides the address. Only a post's address follows front matter `slug:`.

## Rules

- **`published: false` unpublishes a file. `draft:` does not.** Jekyll ignored `draft:` here, so forty posts marked `draft: true` have been public for years; hiding them now would break their links.
- **A post needs its date in its file name** (`YYYY-MM-DD-title.md`). A file in `pages/_posts/` without one is reported by the build and not published.
- **A stub is served but not listed.** A document with fewer than `stub_words` words (a picture counts for fifteen) keeps its address and gets a notice, and is left out of lists, feeds, search and the sitemap, with `noindex`.
- **Categories and tags are lists of slugs.** A string, a comma list and `category:` are all accepted and folded through `taxonomy_aliases`.
- **`featured: true`** puts a post in "Start here" on `/posts/` and on the home page.
- **An address never disappears.** To move a page, add `redirect_from:` to its front matter or an entry under `redirects:` in `_data/site.yml`. `scripts/site/fixtures/legacy-urls.txt` holds every address the Jekyll site served on 2026-12-17, and `scripts/site/site.test.mjs` fails if one stops answering.

## Jekyll syntax in old files

The files were written for Jekyll and were not rewritten. The compiler reads the dialect:

| In the file | What happens |
| --- | --- |
| `{% raw %}…{% endraw %}` | The content is kept as literal text. |
| `{% highlight lang %}…{% endhighlight %}` | Becomes a fenced code block. |
| `{{ site.x }}`, `{{ page.x }}`, `relative_url`, `default:` | Resolved from `_data/site.yml` and the file's front matter. |
| `{% for %}`, `{% if %}`, `{% include %}` and other tags | Removed, and reported by `report.mjs`. |
| `{: .class }`, `{:toc}`, `{::nomarkdown}` | Removed. |
| A link to another `.md` file | Rewritten to that page's address, or to GitHub when the file is not a page. |
| `<script>`, `<style>`, `<iframe>` | Scripts and styles are removed; a frame becomes a link to what it framed. |
| An image that does not exist in the repo | Replaced by its alt text, and reported. |
| A `mermaid` code block, `$$ math $$` | Shown as source. Neither is rendered. |

New content should be plain Markdown with none of the above.

## Content that needs a decision

The rebuild kept every published page reachable. These are the owner's to decide; none was deleted.

- **Copied third-party material.** `pages/_posts/reports/2023-04-20-arab americans.md` is a copy of a 2001 journalists' guide, and `pages/_posts/2024-03-27-bootable-mac-os.md` reproduces an Apple support article. The 21 tutorials in `pages/_docs/jekyll/` are another author's series, and the 75 images they reference were never in this repository.
- **Stubs.** Twelve posts and about twenty notes are a title and a line or less. They are unlisted. Finish them or set `published: false`.
- **AI transcripts.** About thirty posts are chat transcripts or generated fiction filed as posts. They are listed under their categories, not featured.
- **Unpublished post files.** Four files in `pages/_posts/` have no date in their name and were never built: `bash-scripting.md`, `groking-about-it-journey.dev.md`, `gpt/chat_2023_12_14_22_02_47.md` and `gpt/dynamic-sidebar-tree.md`.
- **Misspelled folders.** `pages/_posts/recipies/` and `pages/_notes/cheetsheets/` are shown as "recipes" and "cheatsheets" through `taxonomy_aliases`; the folders were not renamed.
