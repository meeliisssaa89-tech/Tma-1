const express = require('express');
const { registerRoutes } = require('../server/routes');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: false, limit: '50mb' }));

(async () => {
  try {
    const server = await registerRoutes(app);
    
    if (!process.env.VERCEL) {
      const port = process.env.PORT || 5000;
      server.listen(port, '0.0.0.0');
    }
  } catch (e) {
    console.error('Setup error:', e);
  }
})();

module.exports = app;
