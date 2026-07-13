## Travel Explorer (MERN)

### Features added
- **Booking payments (Stripe test mode)**: end-to-end flow with backend order creation + frontend payment + backend verification + confirmed booking.
- **Creator earnings dashboard**: views/likes tracking and earnings calculation (₹1/like, ₹10 per 100 views), plus a Studio-style dashboard UI.

---

## Local setup

### 1) Backend env
Create `backend/.env` (you already have one). Add these Stripe keys:

```bash
STRIPE_SECRET_KEY=sk_test_...
```

> Get keys from Stripe Dashboard → Developers → API keys (Test mode).

### 2) Frontend env
Create `frontend/.env`:

```bash
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

---

## Run locally

### Start MongoDB
Ensure MongoDB is running locally on:
- `mongodb://localhost:27017/travel_explorer`

### Start backend

```bash
cd backend
npm i
node server.js
```

Backend runs on `http://localhost:5000`.

### Start frontend

```bash
cd frontend
npm i
npm run dev
```

Frontend runs on the Vite URL it prints (usually `http://localhost:5173`).

---

## Payment flow (Stripe)

1. Open **Discover** → search → open a hotel → **Book Room**
2. Fill booking details → continue to **`/payment`**
3. Use a Stripe test card, e.g.:
   - Card: `4242 4242 4242 4242`
   - Any future expiry + any CVC
4. On success, booking is marked:
   - `paymentStatus: paid`
   - `bookingStatus: confirmed`

---

## Creator earnings

- Views are incremented when the authenticated feed is fetched.
- Likes update the creator’s totals and earnings.
- Open **Dashboard** (`/dashboard`) to see:
  - total views
  - total likes
  - total earnings (₹)
  - uploaded content list

