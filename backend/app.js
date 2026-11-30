const express = require('express');
const path = require('path');
const rootDir = require('./utils/rootUtils');
const cors = require('cors');
const logger = require('./src/config/logger');
const pinoHttp = require('pino-http');
const uploadRouter = require('./documentUpload/upload.routes');
const multer = require('multer');
const chatRouter = require('./discussionOnDocument/chat.routes');
const uploadDir = path.join(__dirname, "../backend", "uploads");

// const {errorHandler} = require('./src/middlewares/errorHandler');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});
const upload = multer({storage});

const app = express()

const allowedOrigins = (
  process.env.FRONTEND_URLS || 'http://localhost:3000'
)
  .split(',')
  .map((url) => url.trim().replace(/\/+$/, ''));


app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without an Origin header, such as
      // server-to-server requests and certain development tools.
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);



app.use(express.urlencoded({extended:true}))
app.use(express.json())
app.use(upload.single('file')) // Use multer middleware to handle file uploads;
app.use(pinoHttp({ logger }));
app.use(express.static(path.join(rootDir, 'public')))

app.use("/api/upload",uploadRouter)
app.use("/api/chat",chatRouter)

// app.use(errorHandler);

module.exports = app;
