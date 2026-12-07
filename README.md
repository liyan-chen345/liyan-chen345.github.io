# chen.liyan.site

## Write a blog post

1. Copy `example-post.md` to `src/posts/YYYY-MM-DD-short-title.md`. The date and the address (`/blog/short-title/`) come from the file name.
2. Set the `title` and `description` at the top and write the post in Markdown. `$...$` and `$$...$$` are LaTeX.
3. Delete the `draft: true` line, commit and push. The site updates in a minute or two.

Drafts are never published on the site, but this repository is public, so a draft you push can be read on GitHub.

## Update the home page

| To change | Edit |
| --- | --- |
| Papers | `src/_data/publications.yaml` |
| Talks | `src/_data/talks.yaml` |
| Awards | `src/_data/awards.yaml` |
| Coauthor links | `src/_data/people.yaml` |
| Introduction | `src/index.njk` |
| LaTeX macros for posts | `src/_data/macros.yaml` |

## Preview on your computer

Run `npm install` once. Then `npm start` shows the site, drafts included, at <http://localhost:8080> and refreshes as you edit.
