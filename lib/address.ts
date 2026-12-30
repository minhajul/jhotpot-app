/**
 * Where the site lives, for search engines and link previews. Vercel gives the production domain,
 * also to previews, so a new domain is used after the next deploy. Only for code that runs in the
 * build: the browser doesn't get this variable.
 */
export const ADDRESS = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || 'jhotpot-app.vercel.app'}`;
