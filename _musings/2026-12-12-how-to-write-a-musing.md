---
title: "How to write a musing"
summary: "Everything about writing these, in one place. Delete this file once you have read it."
---

Each musing is one file in the `_musings` folder. They are listed on the Musings page newest first, and each one becomes a small spark in the night sky on the home page.

## Starting one

The quickest way: open the Musings page with `?edit` added to the end of the address, then press **✧ New musing**. GitHub opens a new file that is already named with today's date and filled in with the lines you need. Change the words after the date, write, and commit.

If you would rather make the file yourself, the name sets the date and the web address, so it must look like this:

`2026-12-12-a-short-name.md`

At the top, between the two rows of dashes, go the title and, if you like, a one-sentence summary for the list. Keep the quotation marks.

## Short and long

A musing of under about a hundred words is shown whole on the Musings page, with no click needed, like the one just below this in the list. Anything longer is listed by its title and summary and opens on a page of its own, like this one.

## Writing

Blank lines separate paragraphs. `**bold**` and `*italic*` work as you would hope, a line starting with `## ` is a heading, and a link is `[the words](https://the-address)`.

Mathematics goes between double dollar signs. Inside a sentence it sits inline, so `$$E = mc^2$$` gives $$E = mc^2$$. On lines of its own, with a blank line before and after, it is displayed:

$$
\frac{\partial \rho}{\partial t} = -\frac{i}{\hbar}\,[H, \rho]
$$

Anything you would write inside a LaTeX equation works; the scaffolding around it (preamble, packages, `\begin{document}`) does not. Single dollar signs work too for simple formulas, but double ones are safer: the page leaves everything between them exactly as you typed it.

To hide a musing without deleting it, add a line `published: false` under its title.
