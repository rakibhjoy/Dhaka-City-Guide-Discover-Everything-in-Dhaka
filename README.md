# Dhaka City Guide — Discover Everything in Dhaka

A full-stack, map-based digital directory of **Dhaka, Bangladesh** built with **React + Vite + Tailwind CSS** and **Django + Django REST Framework + PostgreSQL (with SQLite dev default) + JWT + Google Maps Platform**.

## Features

- **Smart Natural-Language & Bilingual Search**: Understands English, Bangla (`বাংলা`), and Banglish queries (e.g., *"Where can I buy furniture in Dhaka?"*, *"Best area for wholesale clothes"*, *"পাইকারি কাপড়ের বাজার"*, *"Furniture shops near Mirpur"*, *"Where can I buy tiles and sanitary products?"*).
- **Interactive Dhaka Map**: Dual-engine map component using **Google Maps Platform** (Maps JS API, Places, Geocoding, Directions with live distance & travel time) when `VITE_GOOGLE_MAPS_API_KEY` is configured, with a zero-config **Leaflet / OpenStreetMap** interactive fallback out of the box.
- **20 Curated Dhaka Areas**: Gulshan, Banani, Dhanmondi, Uttara, Mirpur, Mohammadpur, Motijheel, Paltan, New Market, Elephant Road, Karwan Bazar (Kawran Bazar), Old Dhaka, Badda, Rampura, Bashundhara, Tejgaon, Jatrabari, Farmgate, Keraniganj, and Shahbagh.
- **20 Product & Service Categories**: Furniture & Interior, Electronics & Electrical, Mobile & Accessories, Computers & IT Products, Clothing & Fashion, Shoes & Accessories, Wholesale Markets, Grocery & Supermarkets, Restaurants & Food, Construction Materials, Hardware & Sanitary, Automobile & Spare Parts, Medical & Healthcare, Education & Training, Beauty & Cosmetics, Jewellery & Watches, Books & Stationery, Sports & Fitness, Industrial & Manufacturing, and Professional Services.
- **Dynamic Instant Filters**: Filter by Area, Category, Product, Wholesale/Retail, Open Now, Popular Markets, and Nearby Locations (geolocation) without page reload.
- **User Features**: JWT authentication, Save Favorites, Side-by-Side Market Comparison, Share Links, Submit New Places, Suggest Corrections / Report Issues, and User Reviews & Ratings.
- **Admin Dashboard**: Manage Areas, Categories, Listings, Featured flags, User Submissions (Approve/Reject), Issue Reports, and Reviews.
- **Scalable Architecture**: Includes a `City` model so other cities in Bangladesh can be added seamlessly.

## Quick Start

### 1. Backend (Django REST API)

```powershell
cd backend
.\venv\Scripts\python.exe manage.py migrate
.\venv\Scripts\python.exe manage.py seed_dhaka
.\venv\Scripts\python.exe manage.py runserver 8000
```

- API Root: `http://127.0.0.1:8000/api/`
- Django Admin: `http://127.0.0.1:8000/django-admin/`
- Demo Admin Account: `admin` / `admin12345`
- Demo User Account: `explorer` / `dhaka12345`

#### Optional: Use PostgreSQL
Copy `backend/.env.example` to `backend/.env`, start PostgreSQL with `docker compose up -d`, and set `USE_POSTGRES=True`.

### 2. Frontend (React + Vite + Tailwind)

```powershell
cd frontend
npm run dev
```

- Frontend App: `http://localhost:5173`

#### Enable Google Maps Platform
Copy `frontend/.env.example` to `frontend/.env` and set:

```env
VITE_GOOGLE_MAPS_API_KEY=your_restricted_google_maps_api_key
```

Restrict your key by HTTP referrer in Google Cloud Console and enable **Maps JavaScript API**, **Places API**, **Geocoding API**, and **Directions API**.
