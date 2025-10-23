import express from "express";
import questControllers from "../controllers/quest-controllers.js";

const router = express.Router();

router.get("/all", questControllers.getAllQuests);

export default router;
