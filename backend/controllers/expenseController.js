import mongoose from "mongoose";
import Expense from "../models/Expense.js";
import Trip from "../models/Trip.js";
import User from "../models/User.js";
import { createNotifications } from "../utils/notificationService.js";

const notifyTripMembers = async (trip, userId, title) => {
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
        message: `${sender?.name || "A trip member"} added an expense: ${title} for ${trip.title}`,
        type: "Expense",
      })),
    );
  } catch (error) {
    console.error("Expense notification error:", error.message);
  }
};

export const createExpense = async (req, res) => {
  try {
    const { tripId, title, amount, category, date } = req.body;

    if (!tripId || !title || amount === undefined) {
      return res.status(400).json({
        message: "Trip, title and amount are required",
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

    const expense = await Expense.create({
      trip: tripId,
      user: req.userId,
      title,
      amount: Number(amount),
      category,
      date,
    });

    await notifyTripMembers(trip, req.userId, title);

    res.status(201).json({
      message: "Expense added successfully",
      expense,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getExpenses = async (req, res) => {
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

    const expenses = await Expense.find({
      trip: { $in: accessibleTrips.map((trip) => trip._id) },
    })
      .populate("trip", "title destination")
      .sort({ date: -1 });

    res.status(200).json({ expenses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.status(200).json({ message: "Expense deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateExpense = async (req, res) => {
  try {
    const { tripId, title, amount, category, date } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid expense ID",
      });
    }

    if (!tripId || !title || amount === undefined || Number(amount) <= 0) {
      return res.status(400).json({
        message: "Valid trip, title and amount are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({
        message: "Invalid trip ID",
      });
    }

    const trip = await Trip.findOne({
      _id: tripId,
      $or: [{ createdBy: req.userId }, { members: req.userId }],
    });

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    const expense = await Expense.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.userId,
      },
      {
        trip: tripId,
        title: title.trim(),
        amount: Number(amount),
        category,
        date,
      },
      {
        new: true,
        runValidators: true,
      },
    ).populate("trip", "title destination");

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }

    return res.status(200).json({
      message: "Expense updated successfully",
      expense,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};
