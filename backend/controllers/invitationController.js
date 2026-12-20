import mongoose from "mongoose";
import Invitation from "../models/Invitation.js";
import Trip from "../models/Trip.js";
import User from "../models/User.js";
import { createNotification } from "../utils/notificationService.js";

export const sendInvitation = async (req, res) => {
  try {
    const { tripId, email } = req.body;

    if (!tripId || !email) {
      return res.status(400).json({
        message: "Trip ID and email are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({
        message: "Invalid trip ID",
      });
    }

    const invitedEmail = email.trim().toLowerCase();

    const trip = await Trip.findOne({
      _id: tripId,
      createdBy: req.userId,
    });

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found or you are not the trip owner",
      });
    }

    const invitedUser = await User.findOne({
      email: invitedEmail,
    });

    if (invitedUser && invitedUser._id.equals(req.userId)) {
      return res.status(400).json({
        message: "You cannot invite yourself",
      });
    }

    trip.members ||= [];

    if (
      invitedUser &&
      trip.members.some((member) => member.equals(invitedUser._id))
    ) {
      return res.status(400).json({
        message: "This user is already a trip member",
      });
    }

    const existingInvitation = await Invitation.findOne({
      trip: tripId,
      invitedEmail,
    });

    let invitation;

    if (existingInvitation) {
      if (existingInvitation.status === "Pending") {
        return res.status(409).json({
          message: "An invitation has already been sent to this email",
        });
      }

      if (existingInvitation.status === "Accepted") {
        return res.status(409).json({
          message: "This user has already accepted the invitation",
        });
      }

      existingInvitation.status = "Pending";
      existingInvitation.invitedBy = req.userId;
      existingInvitation.invitedUser = invitedUser?._id || null;

      invitation = await existingInvitation.save();
    } else {
      invitation = await Invitation.create({
        trip: tripId,
        invitedBy: req.userId,
        invitedEmail,
        invitedUser: invitedUser?._id || null,
      });
    }

    if (invitedUser) {
      const sender = await User.findById(req.userId);

      await createNotification({
        recipient: invitedUser._id,
        sender: req.userId,
        trip: trip._id,
        message: `${sender.name} invited you to join ${trip.title}`,
        type: "Invitation",
      });
    }

    res.status(existingInvitation ? 200 : 201).json({
      message: "Invitation sent successfully",
      invitation,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "An invitation already exists",
      });
    }

    res.status(500).json({
      message: error.message,
    });
  }
};

export const getReceivedInvitations = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const invitations = await Invitation.find({
      invitedEmail: user.email,
      invitedBy: { $ne: req.userId },
      status: "Pending",
    })
      .populate("trip", "title destination startDate endDate")
      .populate("invitedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ invitations });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getSentInvitations = async (req, res) => {
  try {
    const invitations = await Invitation.find({
      invitedBy: req.userId,
    })
      .populate("trip", "title destination")
      .sort({ createdAt: -1 });

    res.status(200).json({ invitations });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const respondToInvitation = async (req, res) => {
  console.log("RESPOND TO INVITATION FUNCTION CALLED");
  try {
    const { id } = req.params;
    const { action } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid invitation ID",
      });
    }

    if (!["Accepted", "Rejected"].includes(action)) {
      return res.status(400).json({
        message: "Action must be Accepted or Rejected",
      });
    }

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const invitation = await Invitation.findOne({
      _id: id,
      invitedEmail: user.email,
      status: "Pending",
    });

    if (!invitation) {
      return res.status(404).json({
        message: "Pending invitation not found",
      });
    }

    const trip = await Trip.findById(invitation.trip);

    if (!trip) {
      return res.status(404).json({
        message: "Trip no longer exists",
      });
    }

    if (action === "Accepted") {
      trip.members ||= [];

      const alreadyMember = trip.members.some((member) =>
        member.equals(req.userId),
      );

      if (!alreadyMember) {
        trip.members.push(req.userId);
        await trip.save();
      }

      invitation.invitedUser = req.userId;
    }

    invitation.status = action;
    await invitation.save();

    const message =
      action === "Accepted"
        ? `${user.name} accepted your invitation to ${trip.title}`
        : `${user.name} rejected your invitation to ${trip.title}`;

    console.log("ACCEPTANCE NOTIFICATION TRIGGERED");
    console.log("INVITATION SENDER:", invitation.invitedBy);
    console.log("RESPONDING USER:", req.userId);

    await createNotification({
      recipient: invitation.invitedBy,
      sender: req.userId,
      trip: trip._id,
      message,
      type: action === "Accepted" ? "InvitationAccepted" : "InvitationRejected",
    });

    res.status(200).json({
      message: `Invitation ${action.toLowerCase()} successfully`,
      invitation,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const cancelInvitation = async (req, res) => {
  try {
    const invitation = await Invitation.findOneAndDelete({
      _id: req.params.id,
      invitedBy: req.userId,
      status: "Pending",
    });

    if (!invitation) {
      return res.status(404).json({
        message: "Pending invitation not found",
      });
    }

    res.status(200).json({
      message: "Invitation cancelled successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const removeAcceptedMember = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid invitation ID",
      });
    }

    const invitation = await Invitation.findOne({
      _id: id,
      invitedBy: req.userId,
      status: "Accepted",
    });

    if (!invitation) {
      return res.status(404).json({
        message: "Accepted invitation not found",
      });
    }

    const trip = await Trip.findOne({
      _id: invitation.trip,
      createdBy: req.userId,
    });

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found or unauthorized",
      });
    }

    trip.members = (trip.members || []).filter(
      (member) => !member.equals(invitation.invitedUser),
    );

    await trip.save();

    await Invitation.findByIdAndDelete(id);

    res.status(200).json({
      message: "Member removed from trip successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteRejectedInvitation = async (req, res) => {
  try {
    const invitation = await Invitation.findOneAndDelete({
      _id: req.params.id,
      invitedBy: req.userId,
      status: "Rejected",
    });

    if (!invitation) {
      return res.status(404).json({
        message: "Rejected invitation not found",
      });
    }

    return res.status(200).json({
      message: "Rejected invitation deleted successfully",
    });
  } catch (error) {
    console.error("Delete rejected invitation error:", error.message);

    return res.status(500).json({
      message: "Unable to delete rejected invitation",
    });
  }
};
