import express from "express";
import { env } from "./config/env";

const app = express();

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Niirola API is running",
  });
});

app.listen(env.port, () => {
  console.log(`Niirola API running on http://localhost:${env.port}`);
});