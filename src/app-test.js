require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const bodyParser = require('body-parser');
const logger = require('./logger');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());

// Logging middleware
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));

// Configuration
app.disable('x-powered-by');

// Parsers
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.text());
app.use(bodyParser.json({type: ['json', 'jsonld']}));
app.use(require('cookie-parser')());
app.use(require('multer')().array());

// Simple test route
app.all('*', (req, res) => {
  logger.info(`Request received: ${req.method} ${req.originalUrl}`);
  res.json({
    message: 'Echo Server is working!',
    method: req.method,
    url: req.originalUrl,
    headers: req.headers,
    ip: req.ip,
    timestamp: new Date().toISOString()
  });
});

const port = process.env.PORT || 3000;
const server = app.listen(port, () => {
  logger.info(`Echo Server started on port ${port}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('Received SIGTERM signal. Gracefully stopping web server.');
  server.close(() => {
    logger.info('Server stopped successfully.');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('Received SIGINT signal. Gracefully stopping web server.');
  server.close(() => {
    logger.info('Server stopped successfully.');
    process.exit(0);
  });
});

module.exports = server;
