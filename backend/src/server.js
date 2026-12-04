import express from "express";
import cors from "cors";
import { envConfig } from "./config/env.js";
import { healthCheck } from "./controllers/cluster.controller.js";
import apiRoutes from "./routes/index.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", healthCheck);
app.use("/api/v1", apiRoutes);
app.use(errorHandler);

app.listen(envConfig.port, () => {
  console.log(`UniCloud backend running on http://localhost:${envConfig.port}`);
});
