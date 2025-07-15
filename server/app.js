const express = require('express');
const cors = require('cors');
const http = require('http');

const app = express();

app.use(cors());
app.use(express.json());

// Placeholder API route
app.get('/api/ping', (req, res) => {
  res.json({ message: 'pong' });
});

module.exports = app; 