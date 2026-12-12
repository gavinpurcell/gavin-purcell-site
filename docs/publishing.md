# Publishing gavinpurcell.com

Vercel builds the production site when the GitHub repository receives a push to `main`. Preview the built files with `npm run build` and `npm run preview`. Run `npm run lint` and `npm test` after building. Use Node 24 and Chrome. Puppeteer can use installed Chrome or the executable set by `PUPPETEER_EXECUTABLE_PATH`.

## Weekly writing

The GitHub Actions workflow **Publish AI For Humans newsletter** checks the public Beehiiv feed daily at 16:30 UTC. It also supports **Run workflow** on main. A new issue is saved with its body, metadata and cover in the repository. The workflow builds and tests the result, then commits those files. The Vercel GitHub integration publishes that commit. An unchanged feed creates no commit or deployment. No deploy hook or optional public rebuild endpoint is needed.

If the feed is unreachable, the job fails visibly and the current site stays up. Run the workflow again after the feed recovers. GitHub may pause scheduled jobs after extended repository inactivity. Check the Actions tab if the writing page falls behind.

Run `npm run sync` locally to preview incoming posts. Keep the original source ID when editing a headline or slug. Set specific related projects in `src/content/related.js` when appropriate. Until then, new posts link to Work and Contact.

## New pages

Register the route in `src/App.jsx` and `scripts/build-sitemap.mjs`. Add its sharing metadata to `src/components/PageMeta.jsx`. The build reads the sitemap to generate HTML and Markdown, and tests check for missing fields or mismatched links. Individual film routes are generated from `src/content/films.js`. Keep matching transcripts under `src/content/transcripts`.
