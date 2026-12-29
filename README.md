# Sirjay

Online store for phones, accessories, gadgets and electronics in Nigeria. Built with Next.js.

    npm install
    npm run dev

- `lib/samples.ts`: the sample products. They fill a new database once, and the shop shows them while no database is connected
- `lib/products.ts`: categories and kinds of product
- `lib/store-config.ts`: the pay on delivery switch, the preview notice and the starting delivery fees
- `app/admin`: the dashboard for products, prices, stock, orders and delivery fees
- `db/schema.sql`: the database tables
- `assets/`: the original photos. Run `npm run images` after changing one (see `CREDITS.md` for sources)
- `app/globals.css`: brand colours and all styles
- `components/Logo.tsx` and `app/icon.svg`: the placeholder logo
- `client-questions.md`: what still needs an answer from the client

## Database and dashboard

The shop uses a Supabase database. Put these in `.env.local` and in the Vercel project's environment variables. Never commit them.

- `POSTGRES_URL`: the transaction pooler connection string
- `SUPABASE_URL`: the project address, such as `https://abcd.supabase.co`
- `SUPABASE_SECRET_KEY`: the secret key, used only on the server to save and clear out product photos

Then:

    npm run db:setup     # makes the tables, adds the samples and the photo storage
    npm run admin:add    # makes a login for /admin, or resets its password

Run `db:setup` before adding the variables to Vercel, because the site reads the database while it builds.

Each uploaded photo is kept as four small WebP files, about 300 KB at most together. The original is never kept. A photo that no product or order uses is deleted the next time a product is saved or deleted, once it is a day old.

While no database is connected, `/admin` opens without a login and shows samples that can’t be changed. The login comes back once `POSTGRES_URL` is set.

To try things without Supabase, run `npm run db:local` and use `POSTGRES_URL=postgres://postgres:postgres@127.0.0.1:54329/postgres`.

Payments are not connected. With a database, checkout saves each order as not paid. Without one, nothing is sent or stored.
