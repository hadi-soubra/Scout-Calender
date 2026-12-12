# Beirut 02 Portal

One place for the group's leaders to get things done. Each unit signs in with its own account; the calendar opens first and the sidebar links to every other page:

- **Calendar:** every unit pins its events, so everyone can see what's happening at the same time.
- **Evaluation form:** fill it in, download it as a PDF and send it to the group leader. Nothing is sent or stored by the portal; a draft is kept in the browser until the form is cleared.

How it's built:

- **Frontend:** Angular, with FullCalendar for the calendar and jsPDF for the PDF downloads (`web/`)
- **Backend:** a Cloudflare Worker using Hono (`worker/`), with a Cloudflare D1 database (`migrations/`)
- **Accounts:** one per unit. A unit can edit only its own pins; the Group (admin) account can edit everything.

## Adding or changing tasks

- **Pages** are listed in `web/src/app/tasks.ts`. The sidebar links and the URLs are built from that list, in order, and the first one is the page that opens first. To show a task to some accounts only, give it `visibleTo: groupOnly` (the Group account) or `visibleTo: unitsOnly('unit@email', …)`. Hiding a task this way only affects the site's pages; if a task ever reads or saves data, the worker must check access too.
- **The evaluation form's questions** are in `web/src/app/forms/evaluation.form.ts`. Field types: `text`, `textarea`, `number`, `date`, `rating` (1–5) and `choice`. The page and the PDF are both drawn from that file.
- **Another form:** copy `evaluation.form.ts`, give it a new `id`, and add a task for it in `tasks.ts` with `data: { form: yourForm }`.
- The PDF can show English letters, accents and common punctuation. Emoji are dropped, and Arabic text is refused with a message asking for English letters.

## First-time setup

```sh
npm install
npm --prefix web install
npx wrangler login
```

`accounts.json` holds the unit emails, names, colours and initial passwords. It is **gitignored**: keep it private. The seed script hashes the passwords before they go into the database.

## Run locally

```sh
npm run db:migrate:local
npm run seed:local
npm run dev            # builds Angular, then serves on http://localhost:8787
```

## Deploy to Cloudflare

1. Create the database and copy the `database_id` it prints into `wrangler.jsonc`:
   ```sh
   npx wrangler d1 create scout-calendar
   ```
2. Create the tables and the accounts:
   ```sh
   npm run db:migrate:remote
   npm run seed:remote
   ```
3. Deploy:
   ```sh
   npm run deploy
   ```
   The site is live at `https://scout-calendar.<your-subdomain>.workers.dev`. To use your own domain, go to the Cloudflare dashboard, open **Workers & Pages → scout-calendar → Settings → Domains & Routes**.

Later updates only need `npm run deploy`.

## Managing accounts

- To change a password, or to change a unit's name or colour, edit `accounts.json` and run `npm run seed:remote` again. This **overwrites the passwords of every account listed** with the values in the file. Pins are kept.
- To add a unit, add an entry to `accounts.json` and run the seed again.
