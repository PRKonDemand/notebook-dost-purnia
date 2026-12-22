# Notebook Dost Purnia ✏️

**Fair copy, diagram, chart aur project — ghar se pickup, ghar par delivery.**

School students ke liye request website. Service area: **Rajni Chowk, Purnia ke 6 km ke andar** ke schools (list me na ho to "Other School" option hai).

## Prices

| Kaam | Price |
|---|---|
| Fair copy (normal Classmate-size copy) | ₹8 / page |
| Diagram | ₹11 / diagram |
| Chart / Poster | ₹15 / chart |
| Full project | ₹300–₹800 (size + material cost par final) |
| Same-day urgent | +50% extra |

Delivery time pages aur queue par depend karta hai — lagbhag **10 pages = 1 din** (20 pages ≈ 2 din). Nayi request ko pehle wale kaam ke baad next appointment milta hai.

## Pickup charges (Rajni Chowk se ghar ki doori)

| Doori | Charge |
|---|---|
| 0–1 km | FREE |
| 1–2 km | ₹10 |
| 2–3 km | ₹15 |
| 3–4 km | ₹25 |
| 4–6 km | ₹50 |
| 6 km se bahar | Pehle Telegram channel / Instagram page se schedule fix hoga |

## Website ka structure

```
notebook-dost-purnia/
├── index.html    # Poora page: hero, prices, pickup charges, request form
├── styles.css    # Design (mobile-first)
├── app.js        # School list, price calculator, delivery estimate, request banana
├── config.js     # Owner settings: WhatsApp number, Telegram, Instagram links
└── vercel.json   # Vercel deployment settings
```

Koi build step nahi hai — ye plain HTML/CSS/JS hai, isliye Vercel par seedha deploy ho jayegi.

## Live karne se pehle (owner ke liye)

`config.js` me ye teen cheezein bharo:

```js
window.NOTEBOOK_DOST_CONFIG = {
  whatsappNumber: "91XXXXXXXXXX",   // country code ke saath, bina + ke
  telegramUrl: "https://t.me/your_channel",
  instagramUrl: "https://instagram.com/your_page"
};
```

WhatsApp number lagte hi form submit karne par request seedha owner ke WhatsApp par message ban kar jayegi.

## Vercel par deploy

1. [vercel.com](https://vercel.com) par login karo → **Add New → Project**
2. GitHub se `notebook-dost-purnia` repository import karo
3. Framework preset: **Other** (koi build command nahi chahiye)
4. **Deploy** dabao — bas, website live!

## Aage ke plans

- [ ] Real backend (requests database me save hon, admin panel mile)
- [ ] Order status tracking (Pickup → Work in Progress → Ready → Delivered)
- [ ] Handwriting / project samples ki gallery
- [ ] Online advance payment (UPI)
