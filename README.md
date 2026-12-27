# Hashem Wannous

**Software Engineer and Full-Stack Developer, Damascus, Syria**

This is Hashem's personal portfolio: one scrolling page with his projects, work history, skills, education,
certificates and contact details, illustrated in a clay-model style.

> Dedicated Software Engineer specialized in Full-Stack Development using MERN Stack, with 3+ years of experience
> building scalable, responsive web applications using React.js, Next.js, Node.js, Express.js, and MongoDB.
> Proficient in TypeScript, Material-UI, and crafting clean, intuitive user interfaces.

[Résumé (PDF)](public/artifacts/hashem-wannous-resume.pdf) ·
[LinkedIn](https://www.linkedin.com/in/ashamethedestroyer/) ·
[GitHub](https://github.com/AshameTheDestroyer) ·
[Email](mailto:hashem.wannous@gmail.com)

## Highlights

- **Software Engineer Team Lead** at the Syrian Ministry of Administrative Development (Jun 2026 – present):
  leads and mentors junior developers, assigns and reviews their work on Jira and reviews merge requests on GitLab.
- **Built two official government platforms:** the [Ministry of Administrative Development website](https://moad.gov.sy/),
  with its CMS dashboard and the form builder behind its recruitment portal, and [Bunat](https://bunat.moad.gov.sy/),
  Syria's national volunteering platform.
- **AI Software Engineer intern** at Subul Impact Outsourcing (The Hague, remote): AI developer tools with
  LangChain, LangGraph and retrieval-augmented generation, deployed on Microsoft Azure.
- **Front-End Developer** at Unifi Solutions (Canada, remote): 15+ reusable UI components and 16+ features
  delivered in agile sprints, plus 30+ REST APIs in Node.js.
- **Mathware**, a graduation project at Damascus University that helps engineering students learn core
  mathematics with an AI assistant, selected for the FMEE Exhibition.
- **52 certificates**, including Google Project Management, the DeepLearning.AI Deep Learning and Machine Learning
  specializations, the Meta Front-End Developer badge and EF SET English C2, plus ICPC programming contests.
- **Education:** Bachelor of Applied Science in Computer Science, Damascus University (grade 86.47%, 3.45 GPA), and
  a Bachelor of Engineering in Information Technology Engineering in progress at the Syrian Virtual University.
- **Languages:** Arabic (native), English (proficient, C2) and German (intermediate).

## What's on the site

| Section | What you'll find |
| --- | --- |
| Projects | Eight projects, from the government platforms to Skill Sight, an AI-assisted hiring platform, and three games |
| Experience | Each job on a timeline, with what he did there |
| About and Skills | A short introduction, languages, and his skills grouped by area |
| Education and Certificates | Both degrees, and every certificate with its PDF or verification link where one exists |
| Contact | Email, WhatsApp, phone, LinkedIn, GitHub and the résumé |

## Viewing the site

The repository doesn't list a published address yet. To see the site, run it on your own computer with the steps
below, then open the address it prints (usually `http://localhost:5173`).

## Contact

- Email: [hashem.wannous@gmail.com](mailto:hashem.wannous@gmail.com)
- LinkedIn: [linkedin.com/in/ashamethedestroyer](https://www.linkedin.com/in/ashamethedestroyer/)
- GitHub: [github.com/AshameTheDestroyer](https://github.com/AshameTheDestroyer)
- WhatsApp: [wa.me/963947233978](https://wa.me/963947233978)

---

## Run locally

You need [Node.js](https://nodejs.org/) 20.19 or newer.

```
npm install
npm run dev      # local preview with live reload
npm run build    # production build in dist/
```

### Site address

Set `VITE_SITE_URL` to the address the site is published at, in `.env.local` or in the host's build settings
(see `.env.example`). It is used for the canonical link, the share tags, the structured data and `sitemap.xml`.
Without it the build still works, but warns and leaves those out.

### Certificates

All content lives in `src/data/resume.ts`. Each entry in `certificates` has these fields:

| Field | Required | What it holds |
| --- | --- | --- |
| `title` | yes | The certificate's name, as printed on it |
| `issuer` | yes | Who awarded it, e.g. `Meta`. Its icon comes from `issuerIcons` |
| `platform` | no | Where it was earned when that is not the issuer, e.g. `Coursera` or `Credly` |
| `date` | yes | The day it was awarded, as `YYYY-MM-DD` |
| `pdf` | yes, may be `""` | A file in `public/certificates/` written as `certificates/name.pdf`, or a full URL |
| `verifyUrl` | no | The issuer's page that verifies the certificate |
| `featured` | no | `true` shows it among the highlighted cards on top |

A PDF link shows only when `pdf` is filled in, and a verify link only when `verifyUrl` is. Keep the list newest
first. A new issuer needs an entry in `issuerIcons` and a 160 x 160 WebP icon in `public/images/issuers/`.
