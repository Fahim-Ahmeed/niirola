import app from "./app";
import { env } from "./config/env";
import { connectDatabase } from "./config/database";


const startServer = async () => {
    await connectDatabase();
      app.listen(env.port, () => {
      console.log(`Niirola API running on http://localhost:${env.port}`);
    });
  };
  startServer();