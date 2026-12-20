import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
  createTrip,
  getTrips,
  getTripById,
  updateTrip,
  deleteTrip,
} from "../controllers/tripController.js";

const router = express.Router();

router.use(protect);

router.route("/").post(createTrip).get(getTrips);

router.route("/:id").get(getTripById).put(updateTrip).delete(deleteTrip);

export default router;
