# Jhotpot

The landing page for [Jhotpot](https://github.com/minhajul/jhotpot), a small Mac menu bar app that
captures a whole scrolling page in one screenshot.

![The top of the page: "The whole page, in one screenshot."](public/og.png)

The page shows how the app works by doing it. As you scroll, overlapping pictures of a made-up recipe
site are joined into one tall image. The browser really compares them, with a simpler
TypeScript version of the app's own code.

It is built with Next.js, has a light and a dark theme, and loads nothing from other sites.

## Run it

You need [Node.js](https://nodejs.org) 20.9 or later.

```sh
npm install
npm run dev
```

Then open [localhost:3000](http://localhost:3000).

Before you publish, look at the finished site too. Only this version has the security headers:

```sh
npm run build
npm start
```

## Test

```sh
npm test
```

This checks the code that joins the pictures and the code that moves them. It needs Node.js 22.18 or later.

GitHub runs the tests, the build and the type check on every pull request and every push to `main`.
A push is published even if they fail, unless you make the `check` job required for `main` and use pull
requests.

## Deploy

Import the repository at [vercel.com/new](https://vercel.com/new). There is nothing to set up, and
after that every push to `main` is published.

If you add your own domain, deploy once more so that link previews and search engines use it.

## Good to know

- **Facts about the app** come from [its README](https://github.com/minhajul/jhotpot#readme). Change
  this page when they change. The install steps are in both, so keep those the same.
- **The download button** always gets the newest release of the app from GitHub.
- **The privacy policy** at `/privacy` makes promises about the app, and the app links to it. Check them
  against the app's code when it changes, and update the date (`PRIVACY_UPDATED` in `lib/site.ts`).
- **Search engines** find the pages through `app/sitemap.ts`. If you add a page, add it there too, and
  give the page its own `canonical` address.
- **No trackers:** the footer and the privacy policy promise this, so leave Vercel's Web Analytics and Speed Insights off.
- **Preview deployments** do not show the Vercel toolbar. The security headers in `next.config.ts`
  block it.
- **Fonts** are cached for a year. Give a changed font file a new name.

## License

[MIT](LICENSE). The font, [Anek Bangla](https://github.com/EkType/Anek), has its own: the
[SIL Open Font License](public/fonts/OFL.txt).
