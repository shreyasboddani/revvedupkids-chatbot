# Revved Up Kids chatbot

A Next.js chatbot for the Revved Up Kids website, adapted from Elachee Chatbot and The Place Chatbot. It answers public questions about programs, ages, group training, events, volunteering, donations, and contact information. Answers come from Gemini File Search and link to the supporting Revved Up Kids pages. The standalone chat and embeddable widget support English, Spanish, and automatic response-language selection.

## Run locally

Requires Node.js 24 and a Gemini API key that can create and query File Search stores.

```sh
npm ci
cp .env.example .env.local
```

Add `GEMINI_API_KEY` to `.env.local`. To provision a dedicated File Search store and upload the committed website knowledge, run:

```sh
npm run knowledge:sync -- --new-store
```

Copy the printed `GEMINI_FILE_SEARCH_STORE=fileSearchStores/…` line into `.env.local`. Use that same store for Vercel and GitHub. Keep the API key in environment settings.

```sh
npm run dev
```

Open [the local chatbot](http://localhost:3000). `GEMINI_MODEL` defaults to `gemini-3.5-flash-lite`.

## Vercel and website embed

The production build runs `npm run build:vercel`. Set `GEMINI_API_KEY` and `GEMINI_FILE_SEARCH_STORE` on the Vercel project. A production `CRON_SECRET` enables the authenticated Vercel File Search reconciliation job. Redeploy after changing environment values.

Add this script once to the site-wide WordPress footer, for example under **Code Snippets → Header & Footer → Footer** in WPCode. The lower-left launcher opens the chatbot hosted on Vercel. The WordPress installation needs only this snippet.

```html
<script async src="https://revvedupkids-chatbot.vercel.app/widget-loader.js"></script>
```

For a widget that accepts a URL in an iframe, use `https://revvedupkids-chatbot.vercel.app/embed`. The script above adds the floating launcher. The frame policy allows the official Revved Up Kids website and the chatbot's own origin. `data-position="bottom-right"`, `data-theme="auto"`, and `data-prompt="false"` are supported on the script tag.

## Website refresh

- **Continuous integration** checks the knowledge snapshot, tests, lint, TypeScript, and the production build.
- **Detect and commit website knowledge updates** runs daily with a backup trigger, can be run manually in Actions, and accepts the `revvedupkids-website-updated` repository-dispatch event. It reads the approved public pages without model credentials. It verifies core pages and preserves the last valid copy if the crawl temporarily fails. A verified change is committed to `main` and Vercel builds the new revision.
- **Reconcile approved Gemini knowledge** checks the latest main revision, uploads changed documents to Gemini File Search, and precomputes the stable suggested questions in English and Spanish. The GitHub `knowledge-production` environment needs the `GEMINI_API_KEY` secret and the `GEMINI_FILE_SEARCH_STORE` variable. Set the repository variable `ENABLE_GEMINI_SYNC=true` to dispatch this job after a changed refresh. The job can also be started manually. The evening Vercel Cron provides a later reconciliation attempt.
- **Knowledge sources** start with the program, resources, calendar, donation, and contact pages. The crawler follows approved public routes, honors `robots.txt`, and excludes private event URLs and gated video pages. Staff can add public references and documents using the registries in `knowledge/source/`.

```sh
npm run knowledge:refresh
npm run knowledge:sync -- --reconcile
npm run knowledge:sync -- --reconcile --apply
npm run knowledge:precompute
```

The first reconcile command previews changes. The second applies them to the dedicated store. Only use a store created for this chatbot.

## Verify

```sh
npm run knowledge:verify
npm test
npm run lint
npx tsc --noEmit
npm run build
```
