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

- Typeface: Graphik, the one used on vibgyorviva.com. It is a licensed font, so `scripts/fonts.mjs` copies it from that website at build time instead of keeping it in this public repository.
- `public/viva` holds the Viva logo, banner artwork and partner logos taken from vibgyorviva.com. `public/photos` holds free stock photos (see its SOURCES.md).
