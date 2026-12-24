# GenDigital Academy website

Plain HTML, CSS and JavaScript. The published site needs no server code and no installation: upload the folder to any static host.

## Connect the Google Sheet (about 5 minutes)

The sheet controls the learner, collaboration and location numbers, and adds projects to the Our Work page.

1. Create a Google Sheet with two tabs, **Numbers** and **Work**. Import `data/sheet-template/Numbers.csv` and `data/sheet-template/Work.csv` to get the right columns.
2. File > Share > **Publish to web**. Pick the tab **Numbers**, pick **Comma-separated values (.csv)**, press Publish and copy the link.
3. Do the same for the tab **Work**.
4. Paste both links in `data/config.js` and upload that file.

Everything in a published tab can be read by anyone, so keep private information out of this sheet.

Google refreshes a published sheet about every 5 minutes. Open pages check every minute. If the sheet cannot be reached, the site shows the numbers and projects that are built in.

**Work columns**

| Column | Example | Note |
|---|---|---|
| title | Coding day in Bandung | required |
| year | 2026 | required |
| section | Service and outreach | Track record, Service and outreach, or Community engagement. Empty means Service and outreach |
| partner | SMP Harapan | |
| date | 14 January 2026 | |
| place | Bandung | |
| type | In person | In person, Online or Fundraising |
| summary | What happened | a line break starts a new paragraph |
| facts | 40 children; 6 mentors | separate with ; |
| photo | https://... | a direct image link, or a Google Drive link shared with "Anyone with the link" |
| slug | kpmg-2025 | only to change a project that is already on the site. It is the part after # in the project's address |

## Change the built-in content

Edit the files in `data/`, then run this once. It needs Node.js on your computer, not on the host.

    node tools/build.mjs

| File | What it holds |
|---|---|
| `data/site.json` | email, social links, default numbers, timeline, press, partners |
| `data/projects.json` | projects. `section` is `record`, `service` or `community`, and the order in the file is the order on the page |
| `data/branches.json` | Bandung and Yogyakarta: what they do and who leads them |
| `data/articles.json` | articles |
| `data/videos.json` | video lessons (YouTube ids) |
| `data/team.json` | team members. Portraits are in `assets/img/team` |
| `data/team-light.json` | small brightness and colour correction per portrait. A new portrait without a line here is shown as it is |

**Moving partner rows on Home.** Logos come from `partners` in `data/site.json`, with the file in `assets/img/logos/`. Cut the empty margin off a logo first. Use `"fill": true` when the logo has its own coloured background. Partners without a logo file are listed by name, taken from `partner` in `data/projects.json`.

**Link previews.** WhatsApp, LinkedIn and email show `assets/img/share.jpg`. Its address starts with `url` in `data/site.json`. When the site moves to its own domain, change `url` there and run `node tools/build.mjs`.

Page text and layout are in `tools/pages/`. The HTML files are generated, so changes made directly in them are lost at the next build. Styles are in `assets/css/site.css`.

## Projects without a photo

Projects with a `cover` value use a drawn cover in the brand colours (`assets/img/photos/cover-*.webp`). When you have a real photo, save it as `assets/img/photos/<name>.webp`, write `<name>` in `photo`, remove `cover`, and build again.

## Preview on your computer

    node tools/serve.mjs

Then open http://localhost:4173

## Use TT Interphases

Headings use Inter Tight, a close free match, because TT Interphases needs a licence. When you have the web font, put the `.woff2` file in `assets/fonts` and follow the comment at the top of `assets/css/site.css`.

## Credits

GSAP and ScrollTrigger, Lenis, Phosphor Icons, Inter Tight, Poppins, Rosarivo.

## Loading screen

`assets/js/load.js` shows the logo sharpening from pixels, once per visit (per browser tab). Change `MIN` at the top of that file for how long the logo takes to sharpen, in milliseconds. To see it again while testing, open the site in a new tab.

## Motion

| File | What it does |
|---|---|
| `assets/js/motion.js` | All pages: entrances, counting numbers, draggable video rows, buttons that lean to the cursor. |
| `assets/js/pixel.js` | Home: the slogan that breaks into pixels under the cursor. |
| `assets/js/core.js` | Background light and the photo effect. |

Visitors who ask their device for less motion get the same pages without these animations.
