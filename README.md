# Jhotpot website

The landing page for [Jhotpot](https://github.com/minhajul/jhotpot). Built with Next.js and hosted on
Vercel. The pages are made at build time, so nothing runs on a server for each visit.

## Run

```sh
npm install
npm run dev
```

For a last check, `npm run build && npm start` runs the finished site with its security headers.
`npm run dev` does not have those headers.

## Deploy

Import the Git repository at [vercel.com/new](https://vercel.com/new). Vercel recognises Next.js, so
there is nothing to set up. After that, every push to the main branch is deployed. Without Git, run
`npx vercel --prod` in this folder.

Link previews use the production domain of the Vercel project. After adding your own domain, deploy
once more so that they pick it up.

The page says that it has no trackers and loads nothing from other sites. Leave Vercel Web Analytics
and Speed Insights off, or change that sentence in `components/Footer.tsx`. The security headers in
`next.config.ts` also block the Vercel toolbar on preview deployments.

## Files

| File                  | Purpose                                                               |
| --------------------- | --------------------------------------------------------------------- |
| `app/`                | The page, the 404 page, metadata and all styles                       |
| `components/`         | One component for each section, with its text                         |
| `lib/pictures.ts`     | Makes the pictures that all illustrations share                       |
| `lib/scene.ts`        | The capture that runs while you scroll                                |
| `lib/bench.ts`        | The tool for lining up two pictures                                   |
| `lib/desk.ts`         | The three kinds of capture                                            |
| `lib/marks.ts`        | The capture that is drawn on                                          |
| `lib/cuts.ts`         | The PDF page break                                                    |
| `lib/theme.ts`        | Light and dark: follows the system until a visitor uses the button    |
| `lib/motion.ts`       | Easing, and following the scroll position smoothly                    |
| `lib/stitch.ts`       | A short TypeScript version of the app's `stitch.rs` and page breaks   |
| `lib/recipe.ts`       | Draws the made-up recipe page                                         |
| `next.config.ts`      | Security headers                                                      |
| `public/capture.webp`, `public/no-js.css` | Shown when JavaScript is off                      |

The illustrations are drawn on canvases and move on every frame, so `lib/` changes them directly.
React renders the sections around them.

Fonts are cached for a year, so give a changed font file a new name.

The facts about the app come from its README. Update the page when they change, above all the
install section once there is a download.

The font is [Anek Bangla](https://github.com/EkType/Anek) under the SIL Open Font License
(`public/fonts/OFL.txt`).
