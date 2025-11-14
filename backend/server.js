import express from 'express';
import cors from 'cors';
import os from 'os';
import { readDB, writeDB } from './storage.js';

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0'; // Bind to all network interfaces

// Get local IP address
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Skip internal and non-IPv4 addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'NFC Redirect Manager API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      redirect: '/tag/:id',
      update: '/api/update',
      list: '/api/list',
      delete: '/api/delete/:id'
    }
  });
});

// GET /tag/:id - Redirect to stored URL
app.get('/tag/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = await readDB();

    const targetUrl = db.mappings[id];

    if (targetUrl) {
      console.log(`Redirecting tag ${id} to ${targetUrl}`);
      res.redirect(targetUrl);
    } else {
      res.status(404).json({
        error: 'Tag not found',
        message: `No redirect URL found for tag: ${id}`
      });
    }
  } catch (error) {
    console.error('Error reading tag:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/update - Update tag mapping
app.post('/api/update', async (req, res) => {
  try {
    let { id, url } = req.body;

    // Trim whitespace from inputs
    id = id?.trim();
    url = url?.trim();

    if (!id || !url) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'Both id and url are required'
      });
    }

    const db = await readDB();
    db.mappings[id] = url;
    await writeDB(db);

    console.log(`Updated tag ${id} to redirect to ${url}`);
    res.json({
      success: true,
      message: 'Mapping updated successfully',
      mapping: { id, url }
    });
  } catch (error) {
    console.error('Error updating tag:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/list - Get all mappings
app.get('/api/list', async (req, res) => {
  try {
    const db = await readDB();
    const mappings = Object.entries(db.mappings).map(([id, url]) => ({
      id,
      url
    }));
    res.json({ mappings });
  } catch (error) {
    console.error('Error listing tags:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/delete/:id - Delete a mapping (bonus feature)
app.delete('/api/delete/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = await readDB();

    if (db.mappings[id]) {
      delete db.mappings[id];
      await writeDB(db);
      console.log(`Deleted tag ${id}`);
      res.json({
        success: true,
        message: 'Mapping deleted successfully'
      });
    } else {
      res.status(404).json({
        error: 'Tag not found'
      });
    }
  } catch (error) {
    console.error('Error deleting tag:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Only start server if not running on Vercel (Vercel uses serverless functions)
if (process.env.VERCEL !== '1') {
  app.listen(PORT, HOST, () => {
    const localIP = getLocalIP();
    console.log(`🚀 NFC Redirect Server running on:`);
    console.log(`   Local:   http://localhost:${PORT}`);
    console.log(`   Network: http://${localIP}:${PORT}`);
    console.log(`\n📱 Tag endpoint: http://${localIP}:${PORT}/tag/:id`);
    console.log(`⚙️  API endpoint: http://${localIP}:${PORT}/api/update`);
    console.log(`\n💡 Use the Network URL to access from your phone on the same WiFi`);
  });
}

// Export for Vercel serverless functions
export default app;
