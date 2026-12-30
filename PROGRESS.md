# Project Progress — Hotel List Page (CRUD with Responsive UI)

This file tracks completed and verified modules.

## Status Summary

| Module | Title | Status | Commit |
| --- | --- | --- | --- |
| 1 | Project setup | Completed (tests passed & confirmed) | Committed |
| 2 | List page UI | Completed (tests passed & confirmed) | Committed |
| 3 | Add/Edit form | Completed (tests passed & confirmed) | Committed |
| 4 | Redux Toolkit | Completed (tests passed & confirmed) | Committed |
| 5 | PostgreSQL | Completed (tests passed & confirmed) | Committed |
| 6 | REST APIs | Completed (tests passed & confirmed) | Committed |
| 7 | Image upload | Completed (tests passed & confirmed) | Committed |
| 8 | Integration | Completed (tests passed & confirmed) | Committed |
| 9 | Remaining features | Completed (tests passed & confirmed) | Committed |
| 10 | Final delivery | Completed (tests passed & confirmed) | Committed |

## Module Notes

### Module 1: Project setup
- Created `frontend/` (React 18 + Vite 6) and `backend/` (Node.js + Express) with `config`, `controllers`, `middleware`, `routes`, `sql`, and `uploads` folders.
- Added `GET /api/health` endpoint returning `200`.
- Added `.gitignore` (ignores `node_modules/`, `.env`, `backend/uploads/*` while keeping `uploads/.gitkeep` and `.env.example`).
- Added `backend/.env.example` and `frontend/.env.example`.
- Note: On this Windows machine, Avast Web/Mail Shield scans HTTPS; `npm install` uses `NODE_EXTRA_CA_CERTS=C:\Users\User\.certs\avast-root.pem` (public root CA only, strict SSL enabled).
- All automated and manual checks passed.

### Module 2: List page UI
- Added `react-router-dom` with routes for `/`, `/add`, `/edit/:id`, `/hotels/:id`, and `*`.
- Built MDB-style responsive UI matching page 3 of the PDF (`Layout`, `HotelCard`, `Pagination`, `HotelListPage`, plus placeholder pages for Add, Edit, Detail, and 404).
- Added collapsible Price accordion with synced range slider, horizontal cards with stretched-link navigation and independent `EDIT`/`Delete` buttons, flat numbered pagination, and multi-column blue footer.
- Verified production build, all 4 routes, desktop (`1280px`), exact `375px` mobile (no horizontal overflow), and `alt` text on all images.

### Module 3: Add/Edit form
- Built one reusable `HotelForm` component for both Add (`/add`) and Edit (`/edit/:id`) modes.
- Added pure validation rules in `frontend/src/utils/hotelValidation.js` (required fields, JPG/PNG/WEBP by MIME + extension, max 2 MB, title max 255, latitude -90 to 90, longitude -180 to 180, price > 0).
- Added live image preview with `URL.createObjectURL` cleanup; edit mode pre-fills fields and keeps the existing image optional.
- Verified with Node unit tests, `npm run build`, and headless Chrome checks on `/add` and `/edit/1`.

### Module 4: Redux Toolkit
- Installed `@reduxjs/toolkit` and `react-redux`.
- Created `frontend/src/store/store.js` and `frontend/src/store/hotelSlice.js` (`addHotel`, `updateHotel`, `deleteHotel`, selectors).
- Wrapped `<App />` with `<Provider store={store}>` and updated all pages to use `useSelector` and `useDispatch`.
- Verified Add, Edit, and Delete update the list immediately without a page reload in headless Chrome CDP test (plus `npm run build`).

### Module 5: PostgreSQL
- Installed `pg` (native PostgreSQL client, no ORM).
- Created `backend/sql/schema.sql`, `backend/config/db.js`, and `backend/sql/setup.js`.
- Verified connection to existing `hotel_management` database (PostgreSQL 18), all 8 columns (`NOT NULL`), and empty table (`0` rows).
- Confirmed `backend/.env` is ignored by Git and never committed.

### Module 6: REST APIs
- Built all 5 REST endpoints (`GET /api/hotels`, `GET /api/hotels/:id`, `POST /api/hotels`, `PUT /api/hotels/:id`, `DELETE /api/hotels/:id`) using native parameterized SQL (`$1`, `$2`, ...).
- Added validation middleware (`validateHotel.js`), centralized error/404 handling (`errorHandler.js`), partial case-insensitive title search (`ILIKE`), price range filtering, `offset`/`limit` pagination, and `total` count (newest first).
- Verified all status codes (`200`, `201`, `400`, `404`) via automated tests and Postman; cleaned up test records afterwards (`0` rows).

### Module 7: Image upload
- Installed `multer` and added `backend/middleware/upload.js` (MIME + extension validation for JPG/PNG/WEBP, 2 MB limit, safe unique filenames, safe `removeUploadedFile` helper).
- Served `backend/uploads/` statically at `/uploads` in `backend/server.js`.
- Updated routes and controller to save uploaded images, clean up orphan files on any failure (`400`/`404`/`500`), delete old files on replacement, and delete image files on `DELETE`.
- Verified all 9 automated upload/cleanup scenarios and manual Postman `form-data` tests.

### Module 8: Integration
- Installed `axios` and removed all temporary sample data (`sampleHotels.js`, `public/sample-hotels/`, `fileToDataUrl.js`).
- Added `frontend/src/api/hotelApi.js` and rewrote `hotelSlice.js` with Redux async thunks (`fetchHotels`, `fetchHotelById`, `createHotel`, `editHotel`, `removeHotel`).
- Added loading spinner, error card with retry button, and `"No hotels found"` empty state.
- Verified Add, Edit, and Delete persist across hard refreshes, and stopping the backend shows an error state (not success or sample data).

### Module 9: Remaining features
- Installed `leaflet`, `react-leaflet` (`^4.2.1`), and `react-helmet-async` (`^2.0.5`).
- Built `HotelMap` (OpenStreetMap + Vite-safe marker icons), Haversine distance utility (`distance.js`), and `"Show my location"` button with graceful denied-permission handling.
- Added accessible `ConfirmModal` and visible centered `SuccessPopup` shown only after API deletion succeeds.
- Synced search, price filter, and pagination with URL query params (`useSearchParams`), added React Helmet dynamic `<title>` and `<meta name="description">` on every page (with `data-rh="true"` on fallback), and audited `alt` text on all images.
- Verified end-to-end with 6 test hotels and manual browser tests.

### Module 10: Final delivery
- Audited every line of the task PDF (pages 1–3) against the finished application.
- Verified dynamic `<title>` and single `<meta name="description">` (`metaCount: 1`) on every route in Chrome.
- Added `README.md` with setup steps, API reference, security notes, and 5 real app screenshots in `screenshots/` (including updated Salem map marker on `detail-map.png`).
- Added `.postman/` and `postman/` to `.gitignore`.
- Deleted remaining test hotel and uploaded image via the API so the database and `backend/uploads/` start clean (`0` rows, only `.gitkeep`).
