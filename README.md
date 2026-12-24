# Notebook Dost Purnia

**Fair copy, diagram, chart aur project — ghar se pickup, ghar par delivery.**

School students ke liye request website. Service area: **Rajni Chowk, Purnia ke 6 km ke andar** ke schools (list me na ho to "Other School" option hai).

**Live site:** https://notebook-dost-purnia.vercel.app
**Instagram:** [@notebookdost](https://www.instagram.com/notebookdost/)
**Telegram:** https://t.me/Prkgoes

> **Trust rule:** Payment hum delivery ke baad hi lenge — pehle nahi. Pehle kaam complete, phir payment — yahi hamara trust hai.

## Prices

| Kaam | Price |
|---|---|
| Fair copy (normal Classmate-size copy) | ₹7 / page |
| Diagram | ₹10 / diagram |
| Chart / Poster | ₹15 / chart |
| Full project | ₹300–₹800 (size + material cost par final) |
| Same-day urgent (sirf 30 pages tak) | +50% extra |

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

## Features

- **Live price estimate** — pages/diagram/chart chunte hi itemised breakup aur total live dikhta hai. Kuch choose kiye bina koi total nahi dikhta.
- **PDF receipt download** — zaroori (*) field bharne ke baad hi download hota hai, optional khali chalega. Christmas season me receipt par Santa cap, snow aur "Merry Christmas" style aata hai.
- **Writer team (Careers)** — `/career/join` par writer apply kar sakta hai. Deal: **writer ko 60%, Notebook Dost ko 40%**. Confirm hone par hi writer team join karta hai.
- **Complaint form** — `/complaint` par koi bhi shikayat darj kar sakta hai, zyada se zyada **2 photo** saboot ke taur par. Photo WhatsApp style me compress hoti hai (max 1280px, lagbhag 250 KB tak) taaki data bache.
- **Admin panel** — `/admin` par password se login. Teen alag section: **Student Requests**, **Career / Writer**, **Complaints** — har ek ke saath count aur "nayi" badge. Status badlo (Nayi → Pickup fix → Kaam chal raha → Done / Cancel), call/WhatsApp karo, complaint ki photo dekho, request delete karo.
- **Live notification** — nayi request/complaint/career form aate hi admin page par popup, awaaz aur vibration alert.
- **Dark mode + glass UI** — soft shadows, glass cards, smooth animation. Christmas season me halki barf (sirf background me) aur app icon par Santa cap.
- **PWA** — phone ke home screen par app ki tarah add ho sakta hai (apna icon + naam "Notebook Dost").

## Backend — sab kuch ek hi system par

Student request, career application aur complaint — teeno ek hi backend se hote hue ek hi Supabase table me save hote hain. Koi alag setup nahi chahiye kisi naye form ke liye.

```
Student / Writer / Complaint form
        |
        v
api/requests.js  (Vercel serverless function)
        |
        v
Supabase table: notebook_requests  (RLS locked — sirf server access)
        |
        v
/admin panel (password protected) + optional Telegram instant alert
```

Backend live hai aur end-to-end test ho chuka hai. Agar backend kabhi down ho to form Instagram DM fallback dikhata hai, taaki request phir bhi pahunch jaye.

### Backend setup (sirf ek baar, reference ke liye)

1. supabase.com par project banao.
2. SQL Editor me is repo ki `supabase.sql` file run karo (table ban jayegi).
3. Vercel project → Settings → Environment Variables:
   - `SUPABASE_URL` = Supabase Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` = service_role secret key (kisi ko mat bhejna!)
   - `ADMIN_PASSWORD` = admin panel ka password (kam se kam 6 character)
   - Optional: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` (instant alert ke liye)
4. Redeploy karo, phir `/admin` khol kar password daalo.

## Website ka structure

```
notebook-dost-purnia/
├── index.html        # Home: hero, prices, pickup charges, request form
├── app.js            # School list, price calculator, PDF receipt, request submit
├── complaint.html    # Complaint form (2 photo tak, compressed)
├── complaint.js      # Complaint submit + photo compression
├── career/
│   ├── join.html     # Writer team join page (60/40 deal)
│   └── join.js       # Career application submit
├── admin.html        # Owner panel: Requests / Career / Complaints sections
├── api/
│   ├── requests.js   # Backend: save, list, status update, delete
│   └── app-icon.js   # App icon sizes serve karta hai
├── styles.css        # Design (mobile-first, glass UI, dark mode)
├── theme.js          # Dark/light mode
├── christmas.js      # Christmas snow (background only, seasonal)
├── config.js         # Owner settings: WhatsApp, Telegram, Instagram links
├── supabase.sql      # Database table setup (ek baar run)
├── manifest.webmanifest  # PWA / home-screen app
└── vercel.json       # Vercel deployment settings (clean URLs)
```

Koi build step nahi hai — plain HTML/CSS/JS hai, Vercel par seedha deploy hoti hai. GitHub `main` branch par push karte hi Vercel auto-deploy kar deta hai.

## Aage ke plans

- [ ] Server-side price recalculation (student ke phone se aaya total verify ho)
- [ ] Spam protection (rate limit / captcha)
- [ ] Admin login lockout (galat password par kuch der block)
- [ ] Handwriting / project samples ki gallery
- [ ] Order status tracking student ke liye
