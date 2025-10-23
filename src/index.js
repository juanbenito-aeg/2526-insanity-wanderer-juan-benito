import express from "express";
import mongoose from "mongoose";
import questRouter from "./routes/quest-routes.js";

const app = express();

app.use(express.json());

app.use("/quest", questRouter);

async function start() {
  const MONGODB_ROUTE = process.env.MONGODB_ROUTE || "";
  await mongoose.connect(MONGODB_ROUTE);
  console.log("Connected to MongoDB database.");

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, () => {
    console.log(`Listening on port ${PORT}.`);
  });
}

start();
