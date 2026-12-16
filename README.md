# Viva portal

React and Vite prototype for VIBGYOR Viva: view activities, register, and see passes under My Bookings.

```
npm install
npm run dev
npm run build
```

Accounts, registrations and seats are kept in the browser (localStorage). There is no server or payment in this phase.

- `src/data/viva.js`: programmes, activity flows, bird offers and seat rules
- `src/register/`: registration flow
- `src/data/config.js`, `src/data/mdmActivities.js`: activities from Competitions & Tournaments

## Look and assets

- Typeface: Plus Jakarta Sans, as on vibgyormun.com. Free to use (OFL) and bundled through npm.
- Layout follows the style of dreamsetgo.com (dark picture hero with search, card rows, navy bands). No images or text are taken from it.
- `public/viva` holds the Viva logo, banner artwork and partner logos taken from vibgyorviva.com. `public/photos` holds free stock photos (see its SOURCES.md).
- `act-*.webp` and `cut-*.webp` in `public/viva` are crops and cut-outs of Viva's own banner artwork.
