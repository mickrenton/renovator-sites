# Renovator Sites: Trade Bold template

A website template for renovation builders. Every business detail (name, phone, licence, photos, reviews, suburbs and brand colours) comes from one data file, so the same design can be filled for any builder without touching the code.

Live sample: https://mickrenton.github.io/renovator-sites/

## What is where

| Folder or file | What it holds |
| --- | --- |
| `data/sample-business.json` | All the business details for the sample builder (fictional) |
| `data/images/` | The builder's photos (owner photo, hero photo, project photos) |
| `src/` | The Trade Bold design. You should not need to change anything here |
| `public/sample-quote-form.html` | A dummy quote form for testing only |
| `.github/workflows/deploy.yml` | Publishes the site to GitHub Pages when you update the `main` branch |

## One-time setup on your computer

1. Install Node.js (the free "LTS" version) from https://nodejs.org
2. Download this project (on GitHub: green **Code** button, then **Download ZIP**) and unzip it.
3. Open a terminal in the project folder:
   - **Mac:** open Terminal, type `cd ` (with a space), drag the folder onto the window, press Enter.
   - **Windows:** open the folder in File Explorer, click the address bar, type `cmd`, press Enter.
4. Type this and press Enter (only needed once):

```bash
npm install
```

## View the site on your computer

In the terminal, in the project folder:

```bash
npm run dev
```

Then open http://localhost:4321/renovator-sites/ in your browser. The page updates by itself each time you save the data file. Press `Ctrl` + `C` in the terminal to stop.

To see it on your phone, use your browser's phone preview (Chrome: right-click, **Inspect**, then the phone icon at the top left of the panel).

## Change the business details

1. Open `data/sample-business.json` in a text editor (the free VS Code is easiest).
2. Change the text between the quote marks. Keep the quote marks, colons and commas exactly where they are.
3. Save. The site in your browser updates.

Useful sections in the data file:

- `brand`: the dark colour, the accent colour and the button text colour. Colours are written like `#bf5014`. If the button text would be hard to read, the build prints a warning.
- `brand.logo`: leave as `""` to show the business name as the logo, or put a logo file in `data/images/` and write its path, for example `"images/logo.png"`.
- `hero`: the big headline and line underneath on the home page.
- `owner.story`: one paragraph per line in the list.
- `projects`: the first 6 show on the home page; all of them show on the Projects page.
- `contact.quoteFormUrl`: the link to the builder's real quote form (for example a free Google Form or Tally form). It is shown inside the Contact page.

### Photos

Put photos in `data/images/` (any folder inside it is fine) and write the path in the data file, starting after `data/`, for example `"images/smith-reno/kitchen-1.jpg"`. Photos straight off a phone are fine: the build shrinks and compresses them automatically.

The sample photos are plain labelled drawings. Replace them with the builder's real work photos.

### If something is missing

Run this any time to check the data file:

```bash
npm run check-data
```

If a required detail is missing or wrong (for example no phone number, a project with no suburb, or a photo file that does not exist), the check and the build both stop and list every problem, like this:

```
The business data file has 2 problem(s), so the site was not built.
  - contact.phone is missing
  - projects[3].suburb is missing
```

The design never makes up details: anything shown on the site comes from the data file.

## Publish changes

Any change pushed to the `main` branch on GitHub is built and published automatically by GitHub Actions. Check progress on the repository's **Actions** tab. If the data file has a problem, the run fails, shows the list of problems, and the live site stays as it was.

## Making a site for another builder (later)

Copy `data/sample-business.json` to a new file, for example `data/smith-renovations.json`, fill it in, then run:

```bash
BUSINESS_DATA=data/smith-renovations.json npm run dev
```

(On Windows Command Prompt: `set BUSINESS_DATA=data/smith-renovations.json` then `npm run dev`.)

When a builder moves to their own domain, change `site` and `base` in `astro.config.mjs`.
