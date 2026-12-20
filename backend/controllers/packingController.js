import mongoose from "mongoose";
import PackingItem from "../models/PackingItem.js";
import Trip from "../models/Trip.js";
import User from "../models/User.js";
import { createNotifications } from "../utils/notificationService.js";

const notifyTripMembers = async (trip, userId, message) => {
  try {
    const sender = await User.findById(userId).select("name");

    const recipients = [trip.createdBy, ...(trip.members || [])].filter(
      (id) => id && id.toString() !== userId.toString(),
    );

    const uniqueRecipients = [
      ...new Set(recipients.map((id) => id.toString())),
    ];

    await createNotifications(
      uniqueRecipients.map((recipient) => ({
        recipient,
        sender: userId,
        trip: trip._id,
        message: `${sender?.name || "A trip member"} ${message} for ${trip.title}`,
        type: "Packing",
      })),
    );
  } catch (error) {
    console.error("Packing notification error:", error.message);
  }
};

export const createPackingItem = async (req, res) => {
  try {
    const { tripId, name, category } = req.body;

    if (!tripId || !name?.trim()) {
      return res.status(400).json({
        message: "Trip and item name are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({ message: "Invalid trip ID" });
    }

    const trip = await Trip.findOne({
      _id: tripId,
      $or: [{ createdBy: req.userId }, { members: req.userId }],
    });

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    const item = await PackingItem.create({
      trip: tripId,
      user: req.userId,
      name,
      category,
    });

    await notifyTripMembers(trip, req.userId, `added a packing item: ${name}`);

    res.status(201).json({
      message: "Packing item added successfully",
      item,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPackingItems = async (req, res) => {
  try {
    const { tripId } = req.query;

    if (tripId && !mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({ message: "Invalid trip ID" });
    }

    const tripFilter = tripId
      ? {
          _id: tripId,
          $or: [{ createdBy: req.userId }, { members: req.userId }],
        }
      : {
          $or: [{ createdBy: req.userId }, { members: req.userId }],
        };

    const accessibleTrips = await Trip.find(tripFilter).select("_id");

    const items = await PackingItem.find({
      trip: { $in: accessibleTrips.map((trip) => trip._id) },
    })
      .populate("trip", "title destination")
      .populate("user", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({ items });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updatePackingItem = async (req, res) => {
  try {
    const { isPacked } = req.body;

    if (typeof isPacked !== "boolean") {
      return res.status(400).json({
        message: "A valid packed status is required",
      });
    }

    const item = await PackingItem.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: "Packing item not found" });
    }

    const trip = await Trip.findOne({
      _id: item.trip,
      $or: [{ createdBy: req.userId }, { members: req.userId }],
    });

    if (!trip) {
      return res.status(403).json({
        message: "You are not allowed to update this item",
      });
    }

    item.isPacked = isPacked;
    await item.save();

    await notifyTripMembers(
      trip,
      req.userId,
      `${isPacked ? "marked as packed" : "marked as not packed"} the item: ${item.name}`,
    );

    res.status(200).json({
      message: "Packing status updated",
      item,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deletePackingItem = async (req, res) => {
  try {
    const item = await PackingItem.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!item) {
      return res.status(404).json({ message: "Packing item not found" });
    }

    res.status(200).json({
      message: "Packing item deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
