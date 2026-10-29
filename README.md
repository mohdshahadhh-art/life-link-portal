# LifeLink // Emergency Blood Network & Geospatial Dispatch

> **High-Tech Aesthetic Web Application** with **Real Distance Map-Based Searching**, **Donoro 90-Day Recovery Engine**, **Direct Dispatch Notifications**, **Google Authentication**, and an **Isolated Administrator Command Station**.

---

## ⚡ Quick Start

In your terminal or PowerShell inside this folder:
```bash
npm run dev
```
- Starts the development server with **live auto-reload** (`nodemon`).
- Open **`http://localhost:3000`** in your browser.

*(For production hosting such as Hostinger, use `npm start`).*

---

## 🛡️ Key Upgrades Built Per Specifications

### 1. 🔒 Separated Admin Panel (Isolated from Customer Portal)
- **Public Customer Portal:** `http://localhost:3000/` (or `index.html`).
  - Contains **NO administrative tabs** in its navigation.
  - Dedicated entirely to patients, recipients, and volunteer donors.
- **Isolated Administrator Station:** `http://localhost:3000/admin.html` (or `/admin`).
  - Protected behind an **Admin Security Gate**.
  - Requires Administrator authentication (Admin Google Account or `admin@lifelink.com` / `admin123`).
  - Features real-time donor verification, request oversight, blood stock radar, and audit logging.

---

### 2. 📍 Map-Based Donor Searching by Actual Distance
- **Powered by Leaflet.js & Haversine Formula:**
  - Calculates real distance in kilometers (`km`) from the patient's hospital or GPS location to nearby donors.
  - Interactive distance radius slider: **5 km**, **15 km**, **25 km**, **50 km**, **100 km**, or **Any**.
  - **"🎯 Detect My GPS Location"** button automatically centers the radar on your actual device coordinates.
  - Map pins display the donor's blood group badge (`A+`, `O-`, etc.) with a live pulse ring.
  - Clicking any donor pin opens their distance readout (e.g. `📍 3.4 km away • ~8 mins transit`) and direct call/dispatch button.

---

### 3. 🩸 Donoro // 90-Day Automatic Donation Interval Tracker
> *"Donors often write down their last donation date in notes or Facebook bios... Donoro automatically tracks the last donation date and 90-day donation interval."*
- **Visual Cooldown Telemetry:**
  - Circular countdown gauge showing exact days left (e.g. `24 DAYS LEFT IN REST COOLDOWN` or `READY TO DONATE NOW ●`).
  - Automatic calculation of the next eligible date.
- **Biological Recovery Timeline:**
  - *Phase 1 (Days 1–2):* Plasma and fluid volume 100% restored.
  - *Phase 2 (Days 14–21):* Platelets and white blood cells normalized.
  - *Phase 3 (Days 60–90):* Erythrocytes (red blood cells) and iron stores fully replenished.
- **📅 1-Click Calendar Sync:**
  - Generates a `.ics` calendar reminder file to add directly to Google Calendar, Apple Calendar, or Outlook for Day 90.
- **"Log Blood Donation":**
  - Donors log their donation with 1 click, resetting their 90-day cooldown and incrementing their community impact counter.

---

### 4. ⚡ Focused Search UI & Direct Notification Dispatch System
> *"Send blood requests directly to suitable donors so they do not have to constantly monitor Facebook groups or manually search for requests."*
- **Focused Search Matrix:**
  - Search by required blood group, units needed, hospital, location, and date needed.
- **Automated Direct Notification Dispatch:**
  - Automatically matches verified, eligible donors within the distance radius.
  - Dispatches automated direct alerts via SMS and WhatsApp template links.
  - Donors receive an in-portal **"🚨 EMERGENCY DISPATCH ALERT"** notification banner on their profile if an urgent request arises in their area, completely eliminating the need to monitor Facebook groups!

---

### 5. 🎨 Aesthetic Cyber-Brutalist & HUD Design
- Designed taking direct inspiration from the uploaded references (`CYBR_`, `SUTÉRA`, `INSIDER`):
  - High-tech telemetry top bar with live UTC clock and coordinate readouts.
  - Stark contrast, hairline technical borders with crosshairs `+` at section intersections.
  - Numbered editorial indices (`// 01 GEOSPATIAL DONOR RADAR`, `// 02 DONORO 90-DAY INTERVAL ENGINE`, `// 03 DIRECT DISPATCH`).
  - Monospace metadata typography (`JetBrains Mono`) paired with brutalist display typography (`Space Grotesk`).

---

## 🔑 Access & URLs

| Portal | URL | Access Level |
| :--- | :--- | :--- |
| **Customer / Donor Portal** | `http://localhost:3000/` | Public (Donors, Patients, Visitors) |
| **Admin Command Station** | `http://localhost:3000/admin.html` | Restricted (`admin@lifelink.com` / `admin123`) |

### Demo Accounts
- **Admin:** `admin@lifelink.com` / `admin123` (Admin Command Station)
- **Asha Shetty:** `asha@demo.com` / `x` ($A^+$, Sullia, Verified, 0.0 km)
- **Ravi Kumar:** `ravi@demo.com` / `x` ($O^-$, Mangalore, 5 donations, Lifesaver)
- **Pradeep Hegde:** `pradeep@demo.com` / `x` ($A^-$, Puttur, ~28 km away)
- **Kavya Rai:** `kavya@demo.com` / `x` ($O^+$, Sullia, 0.6 km away)
