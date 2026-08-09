import express from "express";
import cors from "cors";
import routes from "./routes";
import {notFoundHandler} from "./middlewares/not-found.middleware";
import {errorHandler} from "./middlewares/error.middleware";
const app = express();

app.use(cors());
app.use(express.json());


app.use("/api/v1", routes);

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Niirola API is running",
  });
});

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);
export default app;