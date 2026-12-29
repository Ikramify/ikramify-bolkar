<p align="center"><img src="logo.png" width="140" alt="IkramiFy BolKar logo"></p>

# IkramiFy BolKar 🗣️

**Bolo, kaam ho jayega.** Voice-first AI for Pakistan's non-English users.

### ▶️ Live App: https://ikramify.github.io/ikramify-bolkar/

## The Problem

Crores of Pakistanis — shopkeepers, farmers, workers, elders — have smartphones but cannot use English apps. Every app demands typing, English menus, and small buttons. They are locked out of digital Pakistan.

## The Solution

BolKar is a voice-first operating layer: one big mic button, speak Roman Urdu, and real work gets done — udhaar khata, orders, bijli bill estimates, reminders. No typing. No English menus. Replies come back in voice too.

## Modules (multi-page web app)

| Page | What it does |
|---|---|
| `index.html` | Landing — problem, how it works, modules, example commands, impact, FAQ |
| `app.html` | **Voice Assistant** — Web Speech API (ur-PK, en fallback), voice reply, typing fallback, command chips |
| `khata.html` | **Udhaar Khata** — customers, balances, search, WhatsApp reminder text |
| `orders.html` | **Orders** — create, status flow, today's sales |
| `bill.html` | **Bijli Bill** — slab estimate + appliance planner |
| `reminders.html` | **Reminders** — add, done, delete |

All pages share one data layer (`assets/app.js`, localStorage) — speak an udhaar in the Voice App and it appears in Khata instantly.

## Voice Commands (Roman Urdu)

- `Ahmed ka 500 udhaar likho` — add udhaar (number words work too: *paanch sau*, *do hazaar*)
- `Bilal ne 200 diye` — record payment
- `Ahmed ka balance kitna hai` — balance query
- `Aaj ki sale kitni hui` — today's sales
- `Order likho 2 biryani` — create order
- `250 unit bijli bill kitna` — bill estimate
- `Kal 9 baje dawai yaad dilao` — reminder
- `Kya kar sakte ho` — help

## Architecture

- Vanilla HTML/CSS/JS multi-page app — zero build step, GitHub Pages ready
- `assets/app.js` — shared clean store (starts empty, professional working mode), Roman Urdu intent engine (name + amount + action parsing, digit & word numbers), slab bill estimator
- Web Speech API for recognition (`ur-PK`) and `speechSynthesis` for voice replies, with graceful typing fallback
- Accessibility-first: big type, large touch targets, mobile bottom navigation

## Roadmap

- Urdu script + Punjabi/Sindhi/Pashto voice
- WhatsApp integration for khata reminders and orders
- Offline-first PWA for low-connectivity areas
- Shopkeeper accounts with cloud sync
- Voice form-filling for government services

## Built by

**Ikramullah Soomro** — DevOps Engineer @ IkramiFy
[GitHub](https://github.com/Ikramify) · [LinkedIn](https://www.linkedin.com/in/ikramullah-soomro/) · [Portfolio](https://linktr.ee/ikramportfolio) · ikramifystudio@gmail.com

## Contact

**Ikramullah Soomro** — DevOps Engineer @ IkramiFy

- **Email:** [ikramifystudio@gmail.com](mailto:ikramifystudio@gmail.com)
- **WhatsApp:** [+92 301 0226151](https://wa.me/923010226151)
- **LinkedIn:** https://www.linkedin.com/in/ikramullah-soomro/
- **GitHub:** https://github.com/Ikramify
- **Portfolio:** https://linktr.ee/ikramportfolio

For a project, collaboration or client order, contact Ikramullah Soomro directly by email or WhatsApp.
