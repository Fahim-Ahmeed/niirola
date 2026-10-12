import app from './app';
import { env } from './config/env';
import { connectDatabase } from './config/database';
import { startCourierMaintenanceJob } from './jobs/courier-maintenance.job';
const startServer = async () => {
  await connectDatabase();
  app.listen(env.port, () => {
    console.log(`Niroola API running on port ${env.port}`);
  });
  startCourierMaintenanceJob();
};
startServer();
