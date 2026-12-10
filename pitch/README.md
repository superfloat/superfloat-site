# Investor deck

`Superfloat_for_Investors.pptx` (December 2026) is published at superfloat.si/investors/pitch/.
Nothing on the site links to that page, and it asks search engines not to index it, so only
people given the link see it.

To update it, replace the `.pptx` and run `pitch/render.sh`. That rewrites the PDF and the
1920 × 1080 slide images in `public/investors/pitch/`. If the slide count changes, update the
slide list and alt text in `public/investors/pitch/index.html`. Merging to `main` deploys it.
