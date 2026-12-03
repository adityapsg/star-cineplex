
import { Router } from "express";
import { getTheatres } from "../controllers/theatreController";

const router = Router();

router.get("/", getTheatres);

export default router;
