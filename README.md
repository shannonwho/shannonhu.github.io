# shannonhu.xyz

Personal site for Shannon Hu. Hand-written HTML, one stylesheet, a little vanilla JavaScript, and the Jekyll that GitHub Pages already runs.

## Add a post

Add a markdown file to `_posts/` named `YYYY-MM-DD-short-title.md`. The date in the filename should match `date` in the front matter.

```markdown
---
title: The title
date: 2026-12-13
summary: Optional one line.
---

The words of the post.
```

`title` and `date` are required. `summary` is optional. The layout and the `/writing/…` URL are applied automatically — nothing else on the site needs to change. A future GitHub Action can drop files like this in from Linear.

## Images

Site images live in `assets/img/`. Keep them small: about 800px on the long side, compressed. In a post, refer to one as `/assets/img/your-file.webp`.

The homepage vignettes are the WebP files already in that folder.

## Run locally

GitHub Pages builds and publishes this. For a preview on your machine:

```bash
bundle config set --local path 'vendor/bundle'
bundle install
bundle exec jekyll serve
```

Then open `http://127.0.0.1:4000`.

`CNAME` is `shannonhu.xyz`. Leave it as it is.
