# HotelStay — Hotel List Page (CRUD with Responsive UI)

A full-stack hotel management web application built with **React (Vite)**, **Redux Toolkit**, **React Router**, **Axios**, **React Leaflet (OpenStreetMap)**, **Node.js**, **Express**, **Multer**, and **PostgreSQL** (native parameterized SQL, no ORM).

## Features

- **Responsive List Page (MDB-style UI)**
  - Card-based horizontal layout on desktop; stacked cards with filters above the list on mobile (`375px`+)
  - Title search bar in header (partial, case-insensitive)
  - Collapsible **Price** filter sidebar with synced range slider, `Min`/`Max` inputs, and `APPLY` button
  - Numbered pagination (`offset` and `limit`, 5 hotels per page, newest first)
  - Loading spinner, error card with retry button, and `"No hotels found"` empty state
  - URL-synced search, price filter, and page (`?title=&minPrice=&maxPrice=&page=`)
- **Reusable Add / Edit Form (`HotelForm`)**
  - Single component used for both creating (`/add`) and editing (`/edit/:id`) hotels
  - Image upload with live browser preview (JPG, PNG, or WEBP, max 2 MB)
  - Full client-side and server-side validation (required fields, title max 255 chars, latitude `-90` to `90`, longitude `-180` to `180`, price `> 0`)
  - When editing, the existing image is previewed and uploading a new image is optional
- **Delete Confirmation & Success Popup**
  - Accessible confirmation modal before deleting
  - Deletes both the PostgreSQL record and the image file on disk
  - Shows a visible centered **Hotel Deleted** success popup only after the API confirms deletion
- **Hotel Detail Page with Interactive Map**
  - Full hotel details and OpenStreetMap marker at the hotel's latitude and longitude
  - **Show my location** button using the browser Geolocation API with distance calculation (Haversine formula)
  - Gracefully handles denied location permission without breaking the page or map
- **SEO & Accessibility**
  - Dynamic `<title>` and single `<meta name="description">` on every page using `react-helmet-async`
  - Meaningful `alt` text on all images and associated `<label>` elements on all inputs

## Screenshots

### List Page (Desktop)
![Hotel list page on desktop](screenshots/list-desktop.png)

### List Page (Mobile 375px)
![Hotel list page on mobile](screenshots/list-mobile.png)

### Add Hotel Form
![Add hotel form](screenshots/add-form.png)

### Edit Hotel Form (Pre-filled)
![Edit hotel form](screenshots/edit-form.png)

### Detail Page & Location Map
![Hotel detail page with OpenStreetMap marker](screenshots/detail-map.png)

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite 6, Redux Toolkit, React Router DOM v6, Axios, React Leaflet (OpenStreetMap), React Helmet Async, plain HTML/CSS |
| Backend | Node.js, Express 4, CORS, Multer, dotenv |
| Database | PostgreSQL with `pg` (native parameterized SQL only, no ORM) |

## Folder Structure

```text
hotel-management/
├── backend/
│   ├── config/
│   │   └── db.js                 # PostgreSQL Pool configuration
│   ├── controllers/
│   │   └── hotelController.js    # CRUD handlers using parameterized SQL
│   ├── middleware/
│   │   ├── errorHandler.js       # 404 & global JSON error handlers
│   │   ├── upload.js             # Multer upload config, type/size checks, file cleanup
│   │   └── validateHotel.js      # Request body, ID, and query parameter validation
│   ├── routes/
│   │   └── hotelRoutes.js        # /api/hotels Express router
│   ├── sql/
│   │   ├── schema.sql            # CREATE TABLE script for hotels (empty, no seed data)
│   │   └── setup.js              # Helper script to run schema.sql & verify table
│   ├── uploads/
│   │   └── .gitkeep              # Uploaded images stored here (ignored by Git)
│   ├── .env.example
│   ├── package.json
│   └── server.js                 # Express app entry point
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── hotelApi.js       # Axios client, image URL & error helpers
│   │   ├── components/
│   │   │   ├── ConfirmModal.jsx  # Delete confirmation dialog
│   │   │   ├── HotelCard.jsx     # Reusable list card
│   │   │   ├── HotelForm.jsx     # Reusable Add/Edit form with image preview
│   │   │   ├── HotelMap.jsx      # React Leaflet + OpenStreetMap map
│   │   │   ├── Layout.jsx        # Header, search bar & footer
│   │   │   ├── Pagination.jsx    # Reusable numbered pagination
│   │   │   └── SuccessPopup.jsx  # Visible delete success modal popup
│   │   ├── pages/
│   │   │   ├── AddHotelPage.jsx
│   │   │   ├── EditHotelPage.jsx
│   │   │   ├── HotelDetailPage.jsx
│   │   │   ├── HotelListPage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── store/
│   │   │   ├── hotelSlice.js     # Redux Toolkit slice & async thunks
│   │   │   └── store.js          # Redux store configuration
│   │   ├── utils/
│   │   │   ├── distance.js       # Haversine distance calculator
│   │   │   └── hotelValidation.js # Client-side validation rules
│   │   ├── App.jsx               # SPA route definitions
│   │   ├── index.css             # Responsive plain CSS styles
│   │   └── main.jsx              # Entry point (Redux Provider + HelmetProvider)
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── screenshots/                  # README screenshots
├── .gitignore
├── PROGRESS.md
└── README.md
```

## Prerequisites

- **Node.js** 18+ (tested with Node.js v22.12.0)
- **PostgreSQL** 14+ (tested with PostgreSQL 18)
- An existing empty PostgreSQL database named `hotel_management`

## Local Setup (Fresh Clone)

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd hotel-management
```

### 2. Configure and start the Backend

```bash
cd backend
npm install
```

Create `backend/.env` by copying `backend/.env.example`:

- **Windows (PowerShell):** `Copy-Item .env.example .env`
- **macOS / Linux:** `cp .env.example .env`

Open `backend/.env` and enter your own PostgreSQL credentials (never commit this file):

```env
PORT=5000
CLIENT_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=5432
DB_NAME=hotel_management
DB_USER=postgres
DB_PASSWORD=your_real_password
```

Make sure the `hotel_management` database already exists in PostgreSQL, then create the `hotels` table and verify it is empty:

```bash
node sql/setup.js
```

Start the backend dev server:

```bash
npm run dev
```

Verify the health endpoint in your browser: `http://localhost:5000/api/health`

### 3. Configure and start the Frontend

Open a **second terminal**:

```bash
cd frontend
npm install
```

*(Optional)* Copy `frontend/.env.example` to `frontend/.env` if your backend runs on a different URL. By default it uses `http://localhost:5000`. Never put database credentials in frontend env files.

Start the frontend dev server:

```bash
npm run dev
```

Open `http://localhost:5173/` in your browser.

> **Note for Windows antivirus HTTPS scanning (e.g., Avast):** If `npm install` fails with `UNABLE_TO_VERIFY_LEAF_SIGNATURE`, export your antivirus's public root CA certificate to a `.pem` file and set `NODE_EXTRA_CA_CERTS` in that terminal session before running `npm install`.

## Database Schema

Located in [backend/sql/schema.sql](backend/sql/schema.sql) (starts empty with no seed data):

```sql
CREATE TABLE IF NOT EXISTS hotels (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  image VARCHAR(500) NOT NULL,
  latitude DECIMAL(10,7) NOT NULL,
  longitude DECIMAL(10,7) NOT NULL,
  price NUMERIC(12,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

## REST API Reference

Base URL: `http://localhost:5000/api/hotels`

| Method | Endpoint | Body | Description | Status Codes |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | — | Health check | `200` |
| `GET` | `/api/hotels?title=&minPrice=&maxPrice=&offset=0&limit=5` | — | List hotels (newest first) with partial case-insensitive title search, price range filter, pagination, and `total` count | `200`, `400`, `500` |
| `GET` | `/api/hotels/:id` | — | Get a single hotel by ID | `200`, `400`, `404`, `500` |
| `POST` | `/api/hotels` | `multipart/form-data` (`image`, `title`, `description`, `latitude`, `longitude`, `price`) | Create a hotel and store its uploaded image on disk | `201`, `400`, `500` |
| `PUT` | `/api/hotels/:id` | `multipart/form-data` (`image` optional) | Update a hotel; keeps old image if none is uploaded; deletes old image file when replaced | `200`, `400`, `404`, `500` |
| `DELETE` | `/api/hotels/:id` | — | Delete a hotel record and its associated image file | `200`, `400`, `404`, `500` |

## Validation & Security

- All database queries use **parameterized SQL** (`$1`, `$2`, ...) to prevent SQL injection.
- Uploaded images are validated by **both MIME type and file extension** (`JPG`, `PNG`, `WEBP`, max `2 MB`).
- Files are stored locally in `backend/uploads/` with unique generated filenames; only the `/uploads/<filename>` path is stored in PostgreSQL.
- Uploaded files are deleted immediately if validation, ID lookup, or database operations fail.
- Database credentials stay strictly in `backend/.env` (ignored by Git) and are never included in frontend code.

## Production Build

```bash
cd frontend
npm run build
npm run preview
```
