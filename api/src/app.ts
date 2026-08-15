import express from 'express';
import cors from 'cors';
import routes from './routes';
import { notFoundHandler } from './middlewares/not-found.middleware';
import { errorHandler } from './middlewares/error.middleware';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
const app = express();

app.use(express.json());
// app.use(cors());

//temporary check
app.get('/api/v1/debug/ip', (req, res) => {
  res.json({
    ip: req.ip,
    ips: req.ips,
    trustProxy: app.get('trust proxy'),
    forwardedFor: req.headers['x-forwarded-for'] ?? null,
  });
});

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.corsAllowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  }),
);
app.use(cookieParser());
// app.use(
//   cors({
//     origin: 'https://localhost:3000',
//     credentials: true,
//   }),
// );
app.use('/api/v1', routes);
app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Niirola API is running',
  });
});

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);
export default app;
