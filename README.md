# Hashem Wannous

Portfolio for Hashem Wannous, Software Engineer and Full-Stack Developer in Damascus, Syria.

```
npm install
npm run dev
npm run build
```

## Search and sharing

Set `VITE_SITE_URL` to the address the site is published at (see `.env.example`), in `.env.local` or in the host's
build settings. `seo.ts` uses it for the canonical link, the Open Graph and Twitter tags, the structured data
and `sitemap.xml`. Without it the build still works, but warns and leaves out everything that needs the address.
The title, description and structured data are written in `seo.ts`. The share image is `public/og-image.jpg`,
1200 x 630.

## Changing the content

| What | Where |
| --- | --- |
| All text, links, projects, jobs | `src/data/resume.ts` |
| Colours | the `:root` block at the top of `src/global.css` |
| Project pictures | `public/images/projects/`, 5:3, about 1280 x 768 |
| Job models | `public/images/experience/`, transparent background, about 1000 x 920 |
| Character | `public/images/character/`, transparent background |
| Signature | `public/images/signature.webp`, with its pen strokes in `src/data/signature.ts` |
| Skill icons | `public/images/skills/`, transparent, 192 x 192 WebP |
| Graduation cap and diploma | `public/images/education/`, transparent |
| Certificate PDFs | `public/certificates/`, named after the certificate in kebab-case |
| Issuer icons | `public/images/issuers/`, transparent, 160 x 160 WebP |

To swap a picture, replace the file and keep its name. For a new project, add an entry to `projects` in
`src/data/resume.ts` and put its picture in the folder. The scroll length follows the number of projects.

Each skill in `skillGroups` shows the icon named after it in lower case, with every run of other characters
turned into a dash, `#` read as "sharp" and `+` as "plus": `React.js` is `react-js.webp`, `C#` is
`c-sharp.webp`, `C++` is `c-plus-plus.webp`. A new skill needs its icon in `public/images/skills/`.

### Certificates

Each entry in `certificates` has these fields:

| Field | Required | What it holds |
| --- | --- | --- |
| `title` | yes | The certificate's name, as printed on it |
| `issuer` | yes | Who awarded it, e.g. `Meta`. Its icon comes from `issuerIcons` |
| `platform` | no | Where it was earned when that is not the issuer, e.g. `Coursera` or `Credly` |
| `date` | yes | The day it was awarded, as `YYYY-MM-DD` |
| `pdf` | yes, may be `""` | The PDF: a file in `public/certificates/` written as `certificates/react-basics.pdf`, or a full URL |
| `verifyUrl` | no | The issuer's page that verifies the certificate, e.g. a Coursera verify link |
| `featured` | no | `true` puts it among the highlighted cards on top; the rest open with "Show the other certificates" |

A certificate shows a PDF link only when `pdf` is filled in, and a verify link only when `verifyUrl` is.
Leave a field empty rather than guessing a link. Keep the list newest first; the archive groups it by year.

A new issuer needs an entry in `issuerIcons` and its icon in `public/images/issuers/`: transparent,
160 x 160 WebP, in the same clay style.

## How the scroll works

`src/hooks/useScene.ts` writes two CSS variables on each scene, `--enter` and `--pin`, and the CSS does the rest.
No animation library is used. People who ask their device for less motion get a still page, and so do phones held sideways.

## New character poses

Attach the figurine picture to an image tool, ask for a plain white background, and use one of these prompts. Every figure keeps the same face: a calm, natural, slightly serious look with realistic proportions, never a cartoon grin.

**Opening (`hero.webp`), green hoodie with the Predator Helios Neo 16S AI**

This is the original opening figure with only the laptop's pixels repainted matte obsidian black and its silhouette edges cleaned of light fringe; the figure itself is untouched. To change the laptop again, edit only that area of the picture rather than generating a new figure.

The lid's glowing emblem is drawn over the picture by `LidLogo` in `src/scenes/Opening.tsx`. If the laptop moves, measure the lid's four corners again and update the `matrix(...)` there.

**About (`about.webp`), black hoodie, walking in with a relaxed hello**

> Clay figurine, full body, no base: swept-back dark hair, black glasses, full beard, black hoodie with a cream paint splash, blue jeans, dark brown boots. Mid-stride towards the viewer, a black backpack over one shoulder, the hand on the right of the picture raised in a small relaxed hello. Calm, slightly serious expression.

**Contact (`contact.webp`), black suit, open-hand invitation**

> Clay figurine bust cut at the waist: medium-length black hair swept back off the forehead in loose, slightly wavy, textured strands with good volume on top and a natural hairline (not slicked down), black rectangular glasses, full beard, black suit, white shirt, green striped tie, small silver eagle lapel pin. Facing the viewer, the hand on the left of the picture raised at chest height with the palm turned up in a welcoming "let's talk" gesture, a thumb and four clearly separated, slightly curled fingers. Calm, confident, slightly serious expression. Leave clear white space around the hand and both elbows so nothing touches the edge of the picture.

The hand reaches into the gap beside the text, so `.contact-character` in `src/global.css` lets the figure grow a little past its column.

Remove the background, then save as WebP with transparency, 630 pixels wide. Check the cutout at 2x over the dark green and near-black section backgrounds: no white or light rim along the hair and silhouette, and no leftover white backdrop in gaps such as between an ear and a hood or inside the glasses.
