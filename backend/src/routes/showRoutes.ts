
import { Router } from "express";
import { getShowsByMovie } from "../controllers/showController";

const router = Router();

router.get("/:movieId", getShowsByMovie);

export default router;
