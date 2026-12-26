# Hashem Wannous

Portfolio for Hashem Wannous, Software Engineer and Full-Stack Developer in Damascus, Syria.

```
npm install
npm run dev
npm run build
```

## Changing the content

| What | Where |
| --- | --- |
| All text, links, projects, jobs | `src/data/resume.ts` |
| Colours | the `:root` block at the top of `src/global.css` |
| Project pictures | `public/images/projects/`, 5:3, about 1280 x 768 |
| Job models | `public/images/experience/`, transparent background, about 1000 x 920 |
| Character | `public/images/character/`, transparent background |
| Signature | `public/images/signature.webp`, with its pen strokes in `src/data/signature.ts` |

To swap a picture, replace the file and keep its name. For a new project, add an entry to `projects` in
`src/data/resume.ts` and put its picture in the folder. The scroll length follows the number of projects.

## How the scroll works

`src/hooks/useScene.ts` writes two CSS variables on each scene, `--enter` and `--pin`, and the CSS does the rest.
No animation library is used. People who ask their device for less motion get a still page, and so do phones held sideways.

## New character poses

Attach the figurine picture to an image tool, ask for a plain white background, and use one of these prompts.

**Opening (`hero.webp`), green hoodie with the Predator Helios Neo 16S AI**

> Keep this exact clay figurine, framing and lighting. Only change the laptop: a slim matte obsidian-black 16-inch lid seen from behind, slightly rounded corners, a crisp chamfered edge, and no logo or marks on it.

The lid's glowing emblem is drawn over the picture by `LidLogo` in `src/scenes/Opening.tsx`. If the laptop moves, measure the lid's four corners again and update the `matrix(...)` there.

**About (`about.webp`), black hoodie, walking and waving**

> Clay figurine, full body, no base: swept-back dark hair, black glasses, full beard, black hoodie with a cream paint splash, blue jeans, black boots. Mid-stride towards the viewer, waving with the hand on the right of the picture, a black backpack over the other shoulder.

**Contact (`contact.webp`), black suit, offering a handshake**

> Clay figurine bust cut at the waist: tight black curls, black glasses, full beard, black suit, white shirt, green striped tie, small silver eagle lapel pin. Smiling, reaching a hand towards the left of the picture for a handshake.

Remove the background, then save as WebP with transparency, 630 pixels wide.
