# NFC Dynamic Link Manager

A minimal fullstack application for managing NFC tag redirects. NFC tags point to a URL like `http://YOUR_IP:3000/tag/:id`, and the backend redirects to dynamically configurable URLs managed through a React admin interface.

**Network Access:** This app is configured to be accessible from any device on your local WiFi network, perfect for testing NFC tags on your phone!

![NFC Redirect Manager Screenshot](Homepage.png)

## Features

- **Network Accessible:** Works from any device on your WiFi (phone, tablet, computer)
- **Edit Mappings:** Inline editing of target URLs
- **Vercel Ready:** Deploy to production in minutes
- Dynamic NFC tag redirect management
- Clean, minimal dark-mode UI
- Real-time mapping list with copy-to-clipboard functionality
- Local JSON file persistence (no database required for local dev)
- Delete mappings with confirmation
- RESTful API

## Project Structure

```
NFC Dynamic Link/
├── backend/              # Node.js + Express server
│   ├── server.js        # Main server file
│   ├── db.json          # JSON database
│   └── package.json
├── frontend/            # React + Vite app
│   ├── src/
│   │   ├── App.jsx      # Main admin component
│   │   ├── App.css      # Component styles
│   │   ├── main.jsx     # React entry point
│   │   └── index.css    # Global styles
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Both your computer and phone must be on the same WiFi network

### Find Your Local IP Address

Before starting, you need to find your computer's local IP address:

**Mac/Linux:**
```bash
ipconfig getifaddr en0
# or
hostname -I | awk '{print $1}'
```

**Windows:**
```bash
ipconfig
# Look for "IPv4 Address" under your active network adapter
```

Your IP will look something like `192.168.1.100` or `10.19.217.109`

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```

   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

   The backend will show both local and network URLs:
   ```
   🚀 NFC Redirect Server running on:
      Local:   http://localhost:3000
      Network: http://10.19.217.109:3000
   ```

### Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. **Update the API URL** (important!):
   - Open `frontend/.env` file
   - Update `VITE_API_URL` with your IP address:
     ```
     VITE_API_URL=http://YOUR_IP_HERE:3000
     ```
   - Example: `VITE_API_URL=http://10.19.217.109:3000`

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

   Vite will show both local and network URLs:
   ```
   ➜  Local:   http://localhost:5173/
   ➜  Network: http://10.19.217.109:5173/
   ```

### Access from Your Phone

1. Make sure your phone is on the same WiFi network as your computer
2. Open your phone's browser
3. Navigate to the **Network URL** shown by Vite (e.g., `http://10.19.217.109:5173`)
4. You can now manage NFC tags from your phone!

## Usage

### Admin Interface

1. Open the network URL in your browser (computer or phone):
   - Computer: `http://localhost:5173`
   - Phone/Network: `http://YOUR_IP:5173`
2. Enter a Tag ID (e.g., "my-tag-001")
3. Enter a Target URL (e.g., "https://example.com")
4. Click "Save Mapping"
5. The mapping will appear in the list below
6. **Edit:** Click "Edit" next to any URL to update it inline
7. **Copy:** Click "Copy" to copy the NFC tag URL to your clipboard
8. **Delete:** Click "✕" to delete a mapping

### NFC Tag Setup

1. Create a mapping in the admin interface
2. Copy the tag URL (e.g., `http://10.19.217.109:3000/tag/my-tag-001`)
   - **Important:** Use your network IP, not localhost!
3. Write this URL to your NFC tag using an NFC writing app (like NFC Tools)
4. Test: Scan the tag with your phone
5. Your phone will be redirected to the configured URL!

**Note:** The tag URL must use your computer's IP address so phones on the same network can access it.

### API Endpoints

#### GET /tag/:id
Redirects to the stored URL for the given tag ID.

**Example:**
```bash
curl http://localhost:3000/tag/demo
# Redirects to https://example.com
```

#### POST /api/update
Creates or updates a tag mapping.

**Request:**
```bash
curl -X POST http://localhost:3000/api/update \
  -H "Content-Type: application/json" \
  -d '{"id": "my-tag", "url": "https://example.com"}'
```

**Response:**
```json
{
  "success": true,
  "message": "Mapping updated successfully",
  "mapping": {
    "id": "my-tag",
    "url": "https://example.com"
  }
}
```

#### GET /api/list
Returns all tag mappings.

**Request:**
```bash
curl http://localhost:3000/api/list
```

**Response:**
```json
{
  "mappings": [
    {
      "id": "demo",
      "url": "https://example.com"
    }
  ]
}
```

#### DELETE /api/delete/:id
Deletes a tag mapping.

**Request:**
```bash
curl -X DELETE http://localhost:3000/api/delete/my-tag
```

**Response:**
```json
{
  "success": true,
  "message": "Mapping deleted successfully"
}
```

## Database

The application uses a simple JSON file (`backend/db.json`) for data persistence:

```json
{
  "mappings": {
    "tag-id-1": "https://example.com",
    "tag-id-2": "https://another-site.com"
  }
}
```

## Production Deployment

### Deploy to Vercel (Recommended)

This app is optimized for Vercel deployment. See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the complete deployment guide.

**Quick Deploy:**

1. Install Vercel CLI: `npm i -g vercel`
2. Deploy backend: `cd backend && vercel`
3. Deploy frontend: `cd ../frontend && vercel`
4. Update frontend environment variable with your backend URL
5. Your NFC tags now work globally!

**Important:** The free deployment uses in-memory storage (data resets on deploy). For production, upgrade to [Vercel KV](https://vercel.com/docs/storage/vercel-kv) (free tier available) or connect a database. See DEPLOYMENT.md for details.

### Other Hosting Options

1. **Backend:** Any Node.js host (Railway, Render, Fly.io, etc.)
   - Deploy the `backend` folder
   - Set environment variable `PORT` if required
   - Use a database for persistent storage

2. **Frontend:** Any static host (Netlify, Cloudflare Pages, etc.)
   - Build: `npm run build` in `frontend` folder
   - Deploy the `dist` folder
   - Set `VITE_API_URL` environment variable to your backend URL

3. **NFC Tags:**
   - Update tag URLs to use your production domain
   - Example: `https://your-app.vercel.app/tag/my-tag-001`

## Technology Stack

- **Backend:** Node.js, Express, CORS
- **Frontend:** React, Vite
- **Data Storage:** JSON file (local filesystem)
- **Styling:** CSS with dark mode theme

## Development

Both servers are configured to be accessible from your local network:
- Backend binds to `0.0.0.0` (all network interfaces)
- Frontend binds to `0.0.0.0` via Vite config
- The frontend makes direct API calls using your local IP address
- No proxy configuration needed

### Changing Your IP Address

If your IP address changes (e.g., after reconnecting to WiFi):

1. Find your new IP address (see "Find Your Local IP Address" section above)
2. Update `frontend/.env`:
   ```
   VITE_API_URL=http://YOUR_NEW_IP:3000
   ```
3. Restart the frontend dev server
4. Your NFC tag URLs will automatically use the new IP

## License

MIT
