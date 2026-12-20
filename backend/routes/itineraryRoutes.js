import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
  createItinerary,
  getItinerary,
  updateItinerary,
  deleteItinerary,
} from "../controllers/itineraryController.js";

const router = express.Router();

router.use(protect);

router.route("/").post(createItinerary).get(getItinerary);

router.route("/:id").put(updateItinerary).delete(deleteItinerary);

export default router;
