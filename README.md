# Hotel Delta Dream — Hotel Management & Channel Manager

A modern Property Management System (PMS) and OTA Channel Manager built with React, Vite, Tailwind CSS v4, and the official `shadcn/ui` component library. Designed for front-desk operations, multi-channel reservation tracking, room and banquet hall inventory, guest ID verification, and GST invoicing.

## Tech Stack

- **Frontend:** React 18, Vite 6
- **UI Library:** Official `shadcn/ui` (Radix UI primitives, CVA, Sonner toasts)
- **Styling & Theme:** Tailwind CSS v4 (`@tailwindcss/vite`), `tw-animate-css`, `next-themes` (Light / Dark / System modes)
- **Icons & Charts:** `lucide-react`, `recharts`
- **Containerization:** Docker, Docker Compose, Nginx 1.27 Alpine

## Key Features

- **Dashboard Overview:**
  - Live KPI cards for Total Bookings, Occupancy Rate, Available Rooms (Deluxe & Premium Deluxe breakdown), and Total Revenue (OTA vs Direct).
  - Date period filtering (`Today`, `Last 7 Days`, `This Month`) with loading skeletons.
  - Channel Distribution progress bars and interactive Recharts Donut chart across MakeMyTrip, Agoda, Goibibo, Booking.com, and Direct / Walk-in.
  - Today's Arrivals and Departures panels with one-click Check-In and Check-Out actions.
- **Official shadcn/ui Collapsible Sidebar & Header:**
  - Desktop icon-only collapsible mode (`collapsible="icon"`) with hover tooltips, edge rail toggle, and `Ctrl + B` keyboard shortcut.
  - Mobile responsive slide-over drawer (`Sheet`).
  - Live available rooms and active bookings count badges.
  - Bottom user menu with Staff Profile editor, PMS Settings dialog, and Log Out.
- **Rooms List & 1st Floor Banquet Hall:**
  - 16 guest rooms across 2nd to 5th floors (`Deluxe` and `Premium Deluxe`) plus 1st Floor Celebration Hall (up to 250 guests).
  - Filter by floor, room type, and live status (`Available`, `Occupied`, `Reserved`, `Cleaning/Maintenance`).
  - Slide-over Room Detail drawer displaying active guest folio, ID proofs, room amenities, housekeeping log, and status actions.
- **Walk-in, Multi-Guest & Concession Booking:**
  - Unified modal supporting both Guest Room and Marriage / Birthday Hall bookings.
  - Guest count stepper (1 to 4 guests) that dynamically adds Name, Phone Number, ID Proof Type (`Aadhaar Card`, `Voter ID`, `Passport`, `Driving License`, `PAN Card`), and ID Number fields for each guest.
  - Built-in Concession / Discount calculation with live final total preview.
- **Bookings Table & Printable Tax Invoice:**
  - Search by guest name, booking ID, room number, or phone; filter by OTA channel and status; sort columns.
  - Printable Room Bill & Tax Invoice modal with editable Food/Room Service charges, Laundry/Extra Bed charges, Concession/Discount, and toggleable 12% GST (6% CGST + 6% SGST).
- **Analytics & Reports:**
  - Hospitality KPIs: ADR, RevPAR, Direct Booking Share, and blended OTA Commissions.
  - 7-Day Revenue Split (Bar Chart) and 7-Day Occupancy Velocity (Area Chart).
  - Channel Net Settlement ledger, Room Category Performance, and CSV export.
- **Staff Auth, Profile, Settings & Theme:**
  - Staff Sign-In screen with custom name, role, shift, and Staff ID.
  - Profile and PMS Settings dialogs (Theme switcher, 2-way OTA sync toggle, default GST toggle, alert preferences, and standard check-out time).

## Project Structure

```text
hotel-managment-system/
├── docker-compose.yml
├── README.md
└── frontend/
    ├── components.json
    ├── Dockerfile
    ├── Dockerfile.dev
    ├── index.html
    ├── jsconfig.json
    ├── nginx.conf
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── hooks/
        │   └── use-mobile.js
        ├── data/
        │   └── mockHotelData.js
        └── components/
            ├── AnalyticsReports.jsx
            ├── BookingsTable.jsx
            ├── ChannelBadge.jsx
            ├── DashboardOverview.jsx
            ├── Footer.jsx
            ├── Header.jsx
            ├── LoginScreen.jsx
            ├── ModeToggle.jsx
            ├── NewBookingModal.jsx
            ├── RoomDetailDrawer.jsx
            ├── RoomGrid.jsx
            ├── RoomInvoiceModal.jsx
            ├── Sidebar.jsx
            ├── UserAccountDialogs.jsx
            └── ui/                  # Official shadcn/ui components
```

## Local Development (Without Docker)

```powershell
cd frontend
npm install
npm run dev
```

Open: `http://localhost:6001` (or the Vite port shown in terminal)

### Production Build & Preview

```powershell
cd frontend
npm run build
npm run preview
```

## Docker Commands

### 1. Production Build & Run (Port 3000)

```powershell
docker compose up --build -d
```

Open: `http://localhost:3000`

### 2. Development Mode with Hot Reload (Port 6001)

```powershell
docker compose --profile dev up --build
```

Open: `http://localhost:6001`

### 3. Check Container Status & Health

```powershell
docker compose ps
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
docker inspect --format "{{.State.Health.Status}}" hotel-delta-dream-frontend
```

### 4. View Logs, Restart & Stop

```powershell
docker compose logs -f
docker compose restart
docker compose down
```
