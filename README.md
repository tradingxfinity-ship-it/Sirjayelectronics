# Sirjay

Online store for phones, accessories, gadgets and electronics in Nigeria. Built with Next.js.

    npm install
    npm run dev

- `lib/products.ts`: the sample catalogue (products, prices, deals, colours, specs)
- `lib/store-config.ts`: delivery fees by state, the pay on delivery switch, and the preview notice
- `assets/`: the original photos. Run `npm run images` after changing one (see `CREDITS.md` for sources)
- `app/globals.css`: brand colours and all styles
- `components/Logo.tsx` and `app/icon.svg`: the placeholder logo
- `client-questions.md`: what still needs an answer from the client

Payments are not connected. Checkout checks the form, then ends without sending or storing anything.
