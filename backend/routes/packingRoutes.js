import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
  createPackingItem,
  getPackingItems,
  updatePackingItem,
  deletePackingItem,
} from "../controllers/packingController.js";

const router = express.Router();

router.use(protect);

router.route("/").post(createPackingItem).get(getPackingItems);

router.patch("/:id", updatePackingItem);
router.delete("/:id", deletePackingItem);

export default router;
