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

- `src/data/viva.js`: the `ONLINE` list names the activities held online; everything else is Offline
- `src/data/blog.js`: blog posts
- `src/data/assistant.js`: answers given by the chat assistant (rule-based, no outside service)
- `src/data/site.js`: phone, social links, testimonial videos, partners

## Connecting the enquiry form

The form posts to `api/enquiry.js`, which passes each enquiry to the address in the Vercel environment variable `ENQUIRY_WEBHOOK_URL`. Until it is set, the form tells visitors to call instead. To collect enquiries in a Google Sheet:

1. In the sheet, open Extensions > Apps Script and paste:

```js
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]
    .appendRow([d.receivedAt, d.name, d.phone, d.email, d.role, d.topic, d.message]);
  return ContentService.createTextOutput('ok');
}
```

2. Deploy > New deployment > Web app. Run as yourself, access: Anyone. Copy its URL.
3. In Vercel, open the project's Settings > Environment Variables, add `ENQUIRY_WEBHOOK_URL` with that URL, and redeploy.

Keep the URL private: anyone who has it can add rows.

## Look and assets

- Typeface: Plus Jakarta Sans, as on vibgyormun.com. Free to use (OFL) and bundled through npm.
- Layout follows the style of dreamsetgo.com (dark picture hero with search, card rows, navy bands). No images or text are taken from it.
- `public/viva` holds the Viva logo, banner artwork and partner logos taken from vibgyorviva.com. `public/photos` holds free stock photos (see its SOURCES.md).
- `act-*.webp` and `cut-*.webp` in `public/viva` are crops and cut-outs of Viva's own banner artwork.

- `voice-*.jpg` are preview pictures of testimonial videos on Viva's YouTube channel (@VivaVIBGYOR).
