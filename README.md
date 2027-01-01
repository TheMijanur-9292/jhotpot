# Jhotpot (ঝটপট)

A SaaS app for catering businesses. Say or type an order to get a quotation, then manage customers, events, employees and profit in one place. Works in English, Bengali and Hindi, on phones and computers.

## Demo

**[Open the Jhotpot demo](https://claude.ai/artifact/Rg7ddL64fwtNupYKP3dNDB)**

https://claude.ai/artifact/Rg7ddL64fwtNupYKP3dNDB

This is the first clickable prototype, in Bengali and English, with sample data. The link is private: it opens only for its owner until it is shared.

Built with Next.js 16, React 19, TypeScript and Postgres (Neon).

## Features

- **Homepage:** visitors can type an order and see the quotation without logging in
- **Quotations:** items, prices, discount, advance and date are read from typed or spoken text. Share on WhatsApp, print or save as PDF, duplicate
- **Events:** staff duties, double-booking warnings, customer payments, expenses and profit
- **Employees:** attendance, overtime, wages and advances
- **Languages:** English by default, with Bengali and Hindi in the menu at the top. Orders can be typed or spoken in any of the three, or a mix
- **Team logins:** owner, manager and employee roles, added with invite links
- **Plans:** 30-day trial, then Free, Pro or Business
- **SaaS owner page:** `/admin`

## Not included yet

- **Online payments.** When an owner asks for a plan, the request is recorded. Once you receive the money, turn the plan on for one month from `/admin`.
- **Sending email.** Email addresses are not verified, and forgotten passwords need a reset link sent by hand. Owners make links for their team; you make links for owners from `/admin`.
- **Privacy policy and terms.** You need both before taking real customers.

## Run it locally

You need Node 22.18 or later.

1. Create a project on Neon and copy the connection string from **Connect**.
2. Copy `.env.example` to `.env` and set `DATABASE_URL`. Never commit `.env`.
3. Run `npm install`.
4. Run `npm run db:migrate` to create the tables.
5. Run `npm run dev` and open http://localhost:3000.
6. Sign up on the site, then run `npm run make-admin -- you@example.com` to open `/admin` for that login.

## Deploy

Set two environment variables on your host: `DATABASE_URL` and `SITE_URL` (for example `https://jhotpot.example.com`). Build with `npm run build` and start with `npm start`. If there are new migrations, run `npm run db:migrate` first.

## Project structure

| Path | Purpose |
|---|---|
| `lib/plans.ts` | Prices and limits. Changes here also update the homepage |
| `lib/parse.ts` | Turns order text into a quotation |
| `lib/data/` | All business data queries |
| `lib/accounts.ts`, `lib/session.ts` | Logins, links and access rules |
| `lib/i18n.ts` | Languages, number and date formats. Text sits in the pages as `t('Bengali', 'English', 'Hindi')` |
| `app/(app)/` | Pages behind the login |
| `app/page.tsx`, `app/try.tsx` | Homepage |
| `db/migrations/` | Database tables. Add a new file for each change; do not edit old ones |

## How business data is kept separate

- Every query in `lib/data/` is filtered by `business_id`, except in `admin.ts`. The id comes from the login session, never from the browser.
- Tables are linked by `(business_id, id)` pairs, so the database itself refuses links between two businesses.
- Every page behind the login and every action on business data starts with an access check such as `requireRole`.

## Tests

Create `.env.test` with the `DATABASE_URL` of a separate, empty database. **Do not use your real database.** Create its tables with `node --env-file=.env.test scripts/migrate.ts`, then run `npm test`.
