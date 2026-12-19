# How to edit this site

Everything happens on github.com, in the browser. There is nothing to install. Change a file, commit, and about a minute later the site at **https://viniciusnevoa.github.io** shows it.

## Where everything lives

| To change | Open |
|---|---|
| The title in the top bar; your name, affiliation, advisor, email and profile links; the "now" line | `_config.yml` |
| About me (the home page) | `index.md` |
| Research interests (the text on the Research page) | `research.md` |
| The list of papers | `_data/papers.yml` |
| A musing | the `_musings` folder, one file per musing |
| The line at the top of Musings or Gallery | `musings.md`, `gallery.md` |
| Gallery pictures | upload into `assets/gallery` |
| Your CV and other PDFs | upload into `assets/files` |
| Colours and fonts | the top of `assets/css/style.css` |

Everything else (`_layouts`, `_includes`, `assets/js`, `404.html`, `feed.xml`) is machinery. You can leave it alone.

## The quickest way: edit mode

Open **https://viniciusnevoa.github.io/?edit** once. A bar appears at the top, and every page gets buttons that open the right file on GitHub: *Edit page*, *✧ New musing*, *＋ Add pictures*, *Papers*, *Name & links*. Your browser remembers this; visitors never see the buttons. Add `?edit=off` to any address to hide them again.

## Editing a file

1. Open the file on GitHub and click the **pencil** icon.
2. Make your changes.
3. Click **Commit changes**, then **Commit changes** again.
4. Refresh the site after a minute.

To change several files at once, press the **.** key on the repository page. That opens a full editor in the browser, with a Markdown preview.

Every file has a **History**. Anything can be undone.

## Writing

The pages are Markdown:

- a blank line starts a new paragraph
- `## A heading`
- `**bold**`, `*italic*`
- `[the words](https://the-address)` for a link

The first paragraph of every page is set large automatically. At the top of each file, between the two lines of dashes, leave everything as it is except `title`.

### Mathematics

Write LaTeX between **double** dollar signs. Inside a sentence it sits inline: `$$\alpha'$$`. On lines of its own, with a blank line before and after, it is displayed:

```
$$
S = \frac{1}{2} \int d^4x \, \partial_\mu \phi \, \partial^\mu \phi
$$
```

Double dollar signs are safest, because Markdown leaves everything between them alone. The maths renderer loads only on pages that contain maths, so every other page stays light.

## Musings

Easiest: in edit mode, press **✧ New musing** on the Musings page. GitHub opens a new file already named with today's date and filled in. Change the words after the date, since they become the web address. Then write and commit.

By hand, a musing is a file in `_musings` named like `2026-12-12-a-short-name.md`, starting with:

```
---
title: "The title"
summary: "One sentence for the list. Optional."
---
```

- A musing under about a hundred words is shown **whole** on the Musings page. A longer one is listed by its title and summary, and opens on a page of its own.
- To hide one without deleting it, add a line `published: false` under the title.
- The first published musing brings Musings into the navigation and adds a subscription link to the footer. The Atom feed at `/feed.xml` works with RSS readers. In edit mode, Musings is always visible.

## Papers

`_data/papers.yml` has one block per paper. Copy a block, keep the two-space indent and the quotation marks:

```
- title: "Title of the paper"
  authors: "With A. Coauthor"
  venue: "JHEP 04 (2026) 112"
  year: 2026
  arxiv: "2604.01234"
```

They are listed under *Publications* on the Research page, below your research interests, newest year first, and linked to arXiv. A paper not yet in a journal gets `venue: "Preprint"`; when it is published, replace that with the journal reference. No arXiv number? Use `url: "https://..."` instead.

## Gallery

Upload pictures into `assets/gallery` (**Add file → Upload files**) and they appear by themselves. The Gallery link appears in the navigation after the first photo and is always visible in edit mode. **The file name is the caption**, and a date at the front sets the order:

- `2026-03-14 Orion over the river.jpg` shows as "Orion over the river", dated 2026-03-14
- `orion-over-the-river.jpg` shows as "Orion over the river"
- camera names like `IMG_2041.jpg` show with no caption

Dated pictures come first, newest first. To change a caption, rename the file. The easiest place to do that is the **.** editor: right-click the file, then *Rename*.

To keep the page light, upload pictures about 2000 pixels across, as JPEG (iPhone HEIC files don't show in most browsers). Photos straight from a phone usually record where they were taken. If that matters, switch it off when exporting. On an iPhone: *Share → Options → Location* off.

## The sidebar on the About page

Your name, tagline, institution and advisor, the GitHub and CV buttons, and your profile links all come from `_config.yml`. The email link appears in the footer. Below the profile links come the `now:` line, if you set one, and your latest musing, which finds itself. The words at the left of the top bar, on every page, are `title:` in the same file.

## The mist in the corner

The swirling mist at the top right of every page is a small fluid simulation in `assets/js/mist.js`. Moving the cursor through it stirs it. It stops while it's scrolled out of sight, and stays still for visitors whose device asks for less motion. To turn it off, set `mist: false` in `_config.yml`.

## Your CV

Upload it into `assets/files` as `cv.pdf` and a **CV** button appears under your name in the sidebar. If you'd rather keep another file name, change `cv_file` in `_config.yml` to match.

## Adding a section

Make a new file at the top level, for example `teaching.md`:

```
---
title: Teaching
nav_order: 5
---

Your text here.
```

It joins the top bar by itself. `nav_order` sets its place. Deleting that line takes a page out of the top bar without deleting it.

## Going public

While `_config.yml` says `draft: true`, search engines are asked to ignore the site. Change it to `false` when you want to be found.

## Visitor numbers

Cloudflare Web Analytics counts visitors without cookies, so the site needs no cookie banner. To turn it on:

1. In the Cloudflare dashboard, open **Web Analytics** and select **Add a site**.
2. Enter `viniciusnevoa.github.io` as the hostname and select **Done**.
3. Under **Manage site**, Cloudflare shows a snippet that ends in `{"token": "..."}`. Copy the letters and numbers between the quotation marks after `token`.
4. Paste them into `cloudflare_analytics: ""` in `_config.yml` and commit.

Visits are counted from then on, under **Web Analytics** in Cloudflare. They take a few minutes to appear. Your own visits are left out in any browser with edit mode on. To stop counting, set `cloudflare_analytics` back to `""`.

## If something goes wrong

- **GitHub emails you that the build failed.** It is almost always `_config.yml` or `_data/papers.yml`: a missing quotation mark, a missing space after a colon, or an indent that slipped. Open the file's History, see what changed last, and fix or restore it.
- **Maths shows up as raw text.** Look for a stray or unmatched dollar sign earlier on that page.
- **A page lost its layout.** Check that the lines between the dashes at the top of the file are intact.
- **A picture doesn't appear.** Check that it is in `assets/gallery` and is a JPEG, PNG, WebP, GIF or AVIF.

## Your own domain (optional)

Buy one (for example from Cloudflare or Namecheap). In this repository, go to **Settings → Pages → Custom domain**, then follow the instructions GitHub shows there. Afterwards, tick **Enforce HTTPS**.
