# Hashem Wannous

Portfolio for Hashem Wannous, Software Engineer and Full-Stack Developer in Damascus.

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
| Job figurines | `public/images/experience/`, portrait PNG with a transparent background, 864 x 1152 |
| Character | `public/images/character/`, transparent background |
| Signature | `public/images/signature.webp`, with its pen strokes in `src/data/signature.ts` |

To swap a picture, replace the file and keep its name. For a new project, add an entry to `projects` in
`src/data/resume.ts` and put its picture in the folder. The scroll length follows the number of projects.

## How the scroll works

`src/hooks/useScene.ts` writes two CSS variables on each scene, `--enter` and `--pin`, and the CSS does the rest.
No animation library is used. People who ask their device for less motion get a still page, and so do phones held sideways.

## New character poses

Attach the original figurine picture to an image tool and use one of these prompts.

**Contact (`contact.webp`), waving**

> Keep this exact clay figurine: same face, hair, beard, glasses, dark green hoodie with no logo, same soft clay texture and lighting. New pose: waist up, body turned slightly to the left of the picture, right hand raised in a friendly wave, other hand relaxed, a warm confident smile and relaxed eyebrows. No laptop, no other objects, no text. Plain light beige background, nothing cropped at the sides or top.

**Opening (`hero.webp`), confident**

> Keep this exact clay figurine: same face, hair, beard, glasses, dark green hoodie with no logo, same soft clay texture and lighting. New pose: seen from the head to the hips, turned slightly to the left of the picture, holding the open laptop on one arm, looking at the viewer with a calm confident smile. No other objects, no text. Plain light beige background, nothing cropped at the sides or top.

Remove the background, then save as WebP with transparency.
