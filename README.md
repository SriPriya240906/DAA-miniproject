# ✈️ Airline Route Cost Optimization — Dijkstra's Algorithm

Find the shortest-cost routes between airports using a C implementation of Dijkstra's Algorithm, served via a Node.js/Express backend and a clean HTML/CSS/JS frontend.

---

## Project Structure

```
/
├── frontend/
│   ├── index.html      ← UI
│   ├── style.css       ← Styling
│   └── script.js       ← API calls & rendering
├── backend/
│   ├── server.js       ← Express server + child_process runner
│   └── package.json
├── c-program/
│   └── dijkstra.c      ← Dijkstra's Algorithm (reads from stdin)
└── README.md
```

---

## Prerequisites

| Tool | Purpose |
|------|---------|
| Node.js (v16+) | Run the backend |
| npm | Install dependencies |
| GCC | Compile the C program |

### Install GCC

- **Windows**: Install [MinGW-w64](https://www.mingw-w64.org/) and add it to PATH, or use [MSYS2](https://www.msys2.org/).
- **macOS**: `xcode-select --install`
- **Linux**: `sudo apt install gcc` (Debian/Ubuntu)

---

## Setup & Run

### 1. Install backend dependencies

```bash
cd backend
npm install
```

### 2. Start the server

```bash
npm start
```

The server starts on **http://localhost:3000** and automatically compiles `dijkstra.c` on first run.

### 3. Open the frontend

Navigate to **http://localhost:3000/index.html** in your browser  
*(the backend serves the frontend statically).*

Or open `frontend/index.html` directly in your browser — both work.

---

## Usage

1. Enter the **number of airports** (2–10).
2. Enter the **cost adjacency matrix** — one row per line, space-separated values. Use `0` for no direct route.
3. Enter the **source airport** (0-indexed).
4. Click **Find Shortest Routes**.

### Example (4 airports)

```
Number of airports: 4

Matrix:
0 10 0 30
10 0 50 0
0 50 0 20
30 0 20 0

Source: 0
```

Expected output:
```
Airport 0 → Cost = 0
Airport 1 → Cost = 10
Airport 2 → Cost = 50
Airport 3 → Cost = 30
```

---

## API

### `POST /optimize`

**Request body (JSON):**
```json
{
  "numAirports": 4,
  "matrix": "0 10 0 30\n10 0 50 0\n0 50 0 20\n30 0 20 0",
  "source": 0
}
```

**Response (JSON):**
```json
{
  "results": [
    { "airport": 0, "cost": 0 },
    { "airport": 1, "cost": 10 },
    { "airport": 2, "cost": 50 },
    { "airport": 3, "cost": 30 }
  ]
}
```
