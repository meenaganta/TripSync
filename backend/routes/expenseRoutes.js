import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
  createExpense,
  getExpenses,
  deleteExpense,
  updateExpense,
} from "../controllers/expenseController.js";

const router = express.Router();

router.use(protect);

router.route("/").post(createExpense).get(getExpenses);

router.delete("/:id", deleteExpense);
router.put("/:id", updateExpense);

export default router;
