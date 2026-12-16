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
