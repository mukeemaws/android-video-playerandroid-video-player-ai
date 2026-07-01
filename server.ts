import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

// Robust path determination for ESM (development) and CJS (production/bundled)
let currentDir = process.cwd();
if (typeof __dirname !== 'undefined') {
  currentDir = __dirname;
} else {
  try {
    currentDir = path.dirname(fileURLToPath(import.meta.url));
  } catch (e) {
    // Fallback to current process directory
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Serve API health routes first
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Default to production mode unless explicitly set to development
  const isProduction = process.env.NODE_ENV !== 'development';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // If running in production mode, currentDir is usually '/app/applet/dist' (where server.cjs is)
    const distPath = currentDir.endsWith('dist') ? currentDir : path.join(currentDir, 'dist');
    
    console.log(`[Server] Running in production mode.`);
    console.log(`[Server] Serving static files from: ${distPath}`);
    
    app.use(express.static(distPath));
    
    // SPA wildcard fallback
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] Listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Server] Failed to start:', err);
  process.exit(1);
});
