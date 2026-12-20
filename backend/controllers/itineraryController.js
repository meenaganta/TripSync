import mongoose from "mongoose";
import Itinerary from "../models/Itinerary.js";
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
        message: `${sender?.name || "A trip member"} ${message} ${trip.title}`,
        type: "Itinerary",
      })),
    );
  } catch (error) {
    console.error("Itinerary notification error:", error.message);
  }
};

export const createItinerary = async (req, res) => {
  try {
    const {
      tripId,
      title,
      description,
      date,
      startTime,
      endTime,
      location,
      category,
    } = req.body;

    if (!tripId || !title || !date) {
      return res.status(400).json({
        message: "Trip, activity title and date are required",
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

    const activityDate = new Date(date);

    if (Number.isNaN(activityDate.getTime())) {
      return res.status(400).json({ message: "Invalid activity date" });
    }

    const tripStart = new Date(trip.startDate);
    const tripEnd = new Date(trip.endDate);

    if (
      activityDate < new Date(tripStart.toDateString()) ||
      activityDate > new Date(tripEnd.toDateString())
    ) {
      return res.status(400).json({
        message: "Activity date must be within the trip dates",
      });
    }

    const activity = await Itinerary.create({
      trip: tripId,
      user: req.userId,
      title,
      description,
      date: activityDate,
      startTime,
      endTime,
      location,
      category,
    });

    await notifyTripMembers(
      trip,
      req.userId,
      `added an itinerary activity: ${title} for`,
    );

    res.status(201).json({
      message: "Activity added successfully",
      activity,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getItinerary = async (req, res) => {
  try {
    const { tripId } = req.query;

    if (!tripId || !mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({ message: "Valid trip ID is required" });
    }

    const trip = await Trip.findOne({
      _id: tripId,
      $or: [{ createdBy: req.userId }, { members: req.userId }],
    });

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    const activities = await Itinerary.find({
      trip: tripId,
    })
      .populate("user", "name")
      .sort({ date: 1, startTime: 1 });

    res.status(200).json({ activities });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateItinerary = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid activity ID" });
    }

    const activity = await Itinerary.findById(id);

    if (!activity) {
      return res.status(404).json({
        message: "Itinerary activity not found",
      });
    }

    const trip = await Trip.findOne({
      _id: activity.trip,
      $or: [{ createdBy: req.userId }, { members: req.userId }],
    });

    if (!trip) {
      return res.status(403).json({
        message: "You are not allowed to update this activity",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "date",
      "startTime",
      "endTime",
      "location",
      "category",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        activity[field] = req.body[field];
      }
    });

    if (!activity.title.trim()) {
      return res.status(400).json({ message: "Activity title is required" });
    }

    if (Number.isNaN(new Date(activity.date).getTime())) {
      return res.status(400).json({ message: "Invalid activity date" });
    }

    const activityDate = new Date(activity.date);
    const tripStart = new Date(trip.startDate);
    const tripEnd = new Date(trip.endDate);

    if (
      activityDate < new Date(tripStart.toDateString()) ||
      activityDate > new Date(tripEnd.toDateString())
    ) {
      return res.status(400).json({
        message: "Activity date must be within the trip dates",
      });
    }

    await activity.save();

    await notifyTripMembers(
      trip,
      req.userId,
      `updated the itinerary activity: ${activity.title} for`,
    );

    res.status(200).json({
      message: "Activity updated successfully",
      activity,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteItinerary = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid activity ID" });
    }

    const activity = await Itinerary.findById(id);

    if (!activity) {
      return res.status(404).json({ message: "Activity not found" });
    }

    const trip = await Trip.findOne({
      _id: activity.trip,
      $or: [{ createdBy: req.userId }, { members: req.userId }],
    });

    if (!trip) {
      return res.status(403).json({
        message: "You are not allowed to delete this activity",
      });
    }

    await Itinerary.findByIdAndDelete(id);

    res.status(200).json({
      message: "Activity deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
