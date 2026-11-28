# wealthsuccessdigital.com

Static site for Wealth Success Digital. Plain HTML, CSS and a little JavaScript. No build step.

## Pages

| File | URL |
| --- | --- |
| `index.html` | `/` |
| `about.html` | `/about` |
| `seo.html` | `/seo` |
| `video.html` | `/video` |
| `contact.html` | `/contact` |
| `404.html` | shown for missing pages |

`vercel.json` turns on clean URLs, so `/about` serves `about.html`.

## Before going live

1. **Contact form.** Create a free form at formspree.io, copy its ID, and replace `YOUR_FORM_ID` in `contact.html`. Until then the form shows an error message that points visitors to your email.
2. **Headshot.** Replace the `[Headshot]` circles on `index.html` and `about.html` with an `<img>` of you.
3. **FAQ placeholders.** Fill in pricing and turnaround answers in `seo.html` and `video.html` (search for `[Your`).

## Deploy (GitHub + Vercel)

1. Create a new GitHub repo and push this folder to it.
2. In Vercel: **Add New → Project**, import the repo. Framework preset: **Other**. No build command, output directory is the root.
3. Deploy, then **Settings → Domains** and add `wealthsuccessdigital.com` (and `www`). Update DNS at your registrar as Vercel instructs.

## After launch

- Submit `https://wealthsuccessdigital.com/sitemap.xml` in Google Search Console.
- Add GA4 (paste the tag into the `<head>` of every page) and mark form submissions as a conversion.
- Add a privacy policy page before collecting form data at scale, and link it in the footer.

## Editing

- Shared styles: `assets/site.css`. Most layout styles are inline in each page.
- Scripts: `assets/site.js` (mobile menu, homepage hero animation, contact form).
- Colours and type follow the Wealth Success Digital design system: forest green `#1a472a`, gold `#d4b254`, Poppins headings, Inter body.
