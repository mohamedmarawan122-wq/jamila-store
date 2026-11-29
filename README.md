# متجر جميلة (Jamila store)

Static Arabic (RTL) store for Jamila accessories. No build step: `index.html`, `style.css`, `app.js`, `products.js`, `config.js`, `img/`.

## Edit things
- Products, prices, availability: `products.js` (prices are TEST prices until the real ones are in).
- WhatsApp number, announcement bar, test-price note, order form wiring: `config.js`.
- When real prices are set, change `pricesAreTest` to `false` in `config.js`.

## How orders arrive
Checkout posts the order to a Google Form, and the form's linked Google Sheet collects one row per order
(order id, name, phone, address, notes, items with Instagram links, total, plus the form timestamp).
Payment is cash on delivery. Customers can also send the order through WhatsApp from the same screen.

## Get an email for every new order (later)
1. Open the Google Form > Responses > "Link to Sheets" (already linked) > open the Sheet.
2. In the Sheet: Tools > Notification rules > "Notify me when: A user submits a form" > "Email - right away".
   Or in the Form: Responses tab > three dots > "Get email notifications for new responses".
3. To notify Heba as well, share the Sheet with her email (editor or viewer) and she can add the same rule.

## Local preview
`python3 -m http.server 8000` in this folder, then open http://localhost:8000
