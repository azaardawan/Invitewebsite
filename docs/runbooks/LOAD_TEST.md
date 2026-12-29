# Load test (2026-12-29)

On a **test copy** only (a local database named `bahja_load`, local file storage, the site's production build); never
the live site. The scripts refuse any database that is not local and named `…load…`.

```sh
createdb bahja_load
DATABASE_URL=postgres://…/bahja_load pnpm db:migrate && pnpm db:seed
DATABASE_URL=… OUT=customers.json CUSTOMERS=200 pnpm exec tsx --conditions=react-server --env-file-if-exists=.env scripts/load/setup.ts
# the site: DATABASE_URL=… APP_URL=http://localhost:3200 PRINT_ORIGIN=http://localhost:3200 DISABLE_SCHEDULER=1 pnpm exec next start -p 3200
DATABASE_URL=… WAVE=50 SKIP=0 CUSTOMERS_FILE=customers.json pnpm exec tsx --conditions=react-server --env-file-if-exists=.env scripts/load/drive.ts
CONCURRENCY=100 SECONDS=20 node scripts/load/browse.mjs
```

Each simulated customer, from their own address, all of a wave starting at the same moment: the design page, their
order page, their photos one by one as the order form sends them (2400 px JPEG, about 1 MB), the order placed and paid
(the services the form and the payment webhook call), the receipt page and, for a wedding, the card PDF. Half are a
couple's design with 12 photos (BAHJAFLIX), half a wedding with 3 photos and its printable card (Erbil Hewler).

## Results on 4 processor cores, 15 GB (the live server may use up to 24 cores, 24 GB)

| Customers at once | All done in | Each customer (median) | Photo upload (median / slowest) | Card PDF (median) | Failed |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 4 | 28 s | 27 s | 2.2 s / 3.2 s | 5 s | 0 |
| 10 | 60 s | 56 s | 4.2 s / 9.4 s | 39 s | 0 |
| 25 | 2 min 9 s | 1 min 53 s | 7.3 s / 24.5 s | 71 s | 0 |
| 50 | 4 min 9 s | 3 min 29 s | 14.5 s / 29.6 s | 2 min 12 s | 0 |
| 100 | 8 min 2 s | 6 min 49 s | 30 s / 52 s | 4 min 23 s | 3 of 50 PDFs (over 5 min) |

Peak at 100: the site's server 2.3 GB of memory, Chromium 2.2 GB, 21 database connections; every core busy throughout.
Placing and paying an order stayed under 2.2 s; nothing failed but the slowest PDFs.

Visitors only browsing (home page and design pages, each visitor loading page after page without pause):

| Visitors | Pages a second | Median page | Slowest |
| ---: | ---: | ---: | ---: |
| 20 | 29 | 0.7 s | 1.0 s |
| 50 | 36 | 1.5 s | 1.8 s |
| 100 | 44 | 2.4 s | 2.9 s |
| 200 | 44 | 5.1 s | 6.2 s |

## What limits it

1. **Chromium** (pictures and PDFs) takes most of the processor. Every receipt page that opens starts the receipt's
   preview pictures in the background, so PDFs wait behind them.
2. **Photo uploads**: about 2 s of processor each (resizing and the sizes kept).
3. **Pages**: about 44 pages a second at most; the server renders each page itself (no page is cached).
