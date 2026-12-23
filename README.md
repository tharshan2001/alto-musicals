# Alto Musicals

Next.js site with an admin console. Design notes are in [AGENTS.md](AGENTS.md).

## Run

```bash
npm install
cp .env.example .env.local   # skip if .env.local exists; set both values
npm run dev
```

Site: http://localhost:3000 · Admin: http://localhost:3000/admin (password: `ADMIN_PASSWORD` in `.env.local`).

Needs Node 22.13 or newer (uses the built-in SQLite).

## SMS codes

Checkout confirms the phone number with a code sent through [Notify.lk](https://developer.notify.lk/api-endpoints/).
Create an account, get a sender ID approved (Notify.lk says not to send codes with the demo sender), buy credit,
and fill the three `NOTIFY_` values. A production build refuses orders until they are set.

## Data

Products, categories, page text and uploaded pictures live in `data/alto.db`. It is filled from `seed/` on first run.
Back up that one file. Host it somewhere with a persistent disk (a VPS, Railway, Render, Fly); serverless hosts such as Vercel do not keep the file.

The large photos in `seed/` are stock (see `seed/CREDITS.txt`), not the shop's own.

## GitHub Pages preview

`npm run pages` builds a browse-only copy into `out/` from the local database: no admin, checkout, SMS or callback form; orders go to WhatsApp. Push the contents of `out/` to the `gh-pages` branch to publish.
