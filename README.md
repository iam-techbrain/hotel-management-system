# Hotel Delta Dream — Hotel Management & Channel Manager

## Local Development (Without Docker)
```powershell
cd frontend
npm install
npm run dev
```

## Docker Commands

### 1. Production Build & Run (Port 3000)
```powershell
docker compose up --build -d
```
Open: `http://localhost:3000`

### 2. Development Mode with Hot Reload (Port 5173)
```powershell
docker compose --profile dev up --build
```
Open: `http://localhost:5173`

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
