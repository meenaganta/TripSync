import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
  sendInvitation,
  getReceivedInvitations,
  getSentInvitations,
  respondToInvitation,
  cancelInvitation,
  removeAcceptedMember,
  deleteRejectedInvitation,
} from "../controllers/invitationController.js";

const router = express.Router();

router.use(protect);

router.post("/", sendInvitation);
router.get("/received", getReceivedInvitations);
router.get("/sent", getSentInvitations);
router.patch("/:id/respond", respondToInvitation);
router.delete("/:id", cancelInvitation);
router.delete("/:id/member", removeAcceptedMember);
router.delete("/:id/rejected", deleteRejectedInvitation);

export default router;
