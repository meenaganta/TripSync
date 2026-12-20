import Trip from "../models/Trip.js";
import Invitation from "../models/Invitation.js";

export const createTrip = async (req, res) => {
  try {
    const {
      title,
      destination,
      startDate,
      endDate,
      budget,
      description,
      imageUrl,
    } = req.body;

    if (
      !title?.trim() ||
      !destination?.trim() ||
      !startDate ||
      !endDate ||
      budget === undefined
    ) {
      return res.status(400).json({
        message: "Please fill in all required fields",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const amount = Number(budget);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({
        message: "Please provide valid travel dates",
      });
    }

    if (end < start) {
      return res.status(400).json({
        message: "End date cannot be before start date",
      });
    }

    if (!Number.isFinite(amount) || amount < 0) {
      return res.status(400).json({
        message: "Please enter a valid budget",
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const status =
      end < today ? "Completed" : start > today ? "Upcoming" : "Planning";

    const trip = await Trip.create({
      title: title.trim(),
      destination: destination.trim(),
      startDate: start,
      endDate: end,
      budget: amount,
      description: description?.trim() || "",
      imageUrl: imageUrl?.trim() || "",
      status,
      createdBy: req.userId,
    });

    return res.status(201).json({
      message: "Trip created successfully",
      trip,
    });
  } catch (error) {
    console.error("Create trip error:", error.message);

    return res.status(500).json({
      message: "Unable to create trip",
    });
  }
};

export const getTrips = async (req, res) => {
  try {
    const trips = await Trip.find({
      $or: [{ createdBy: req.userId }, { members: req.userId }],
    }).sort({ startDate: 1 });

    return res.status(200).json({
      count: trips.length,
      trips,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch trips",
    });
  }
};

export const getTripById = async (req, res) => {
  try {
    const trip = await Trip.findOne({
      _id: req.params.id,
      $or: [{ createdBy: req.userId }, { members: req.userId }],
    });

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    return res.status(200).json({ trip });
  } catch (error) {
    return res.status(400).json({
      message: "Invalid trip ID",
    });
  }
};

export const updateTrip = async (req, res) => {
  try {
    const {
      title,
      destination,
      startDate,
      endDate,
      budget,
      description,
      imageUrl,
    } = req.body;

    const trip = await Trip.findOne({
      _id: req.params.id,
      createdBy: req.userId,
    });

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          message: "Trip title is required",
        });
      }

      trip.title = title.trim();
    }

    if (destination !== undefined) {
      if (!destination.trim()) {
        return res.status(400).json({
          message: "Destination is required",
        });
      }

      trip.destination = destination.trim();
    }

    if (startDate !== undefined) {
      trip.startDate = new Date(startDate);
    }

    if (endDate !== undefined) {
      trip.endDate = new Date(endDate);
    }

    if (
      Number.isNaN(trip.startDate.getTime()) ||
      Number.isNaN(trip.endDate.getTime())
    ) {
      return res.status(400).json({
        message: "Invalid travel dates",
      });
    }

    if (trip.endDate < trip.startDate) {
      return res.status(400).json({
        message: "End date cannot be before start date",
      });
    }

    if (budget !== undefined) {
      const amount = Number(budget);

      if (!Number.isFinite(amount) || amount < 0) {
        return res.status(400).json({
          message: "Invalid budget",
        });
      }

      trip.budget = amount;
    }

    if (description !== undefined) {
      trip.description = description.trim();
    }

    if (imageUrl !== undefined) {
      trip.imageUrl = imageUrl.trim();
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    trip.status =
      trip.endDate < today
        ? "Completed"
        : trip.startDate > today
          ? "Upcoming"
          : "Planning";

    await trip.save();

    return res.status(200).json({
      message: "Trip updated successfully",
      trip,
    });
  } catch (error) {
    console.error("Update trip error:", error.message);

    return res.status(500).json({
      message: "Unable to update trip",
    });
  }
};

export const deleteTrip = async (req, res) => {
  try {
    const trip = await Trip.findOne({
      _id: req.params.id,
      createdBy: req.userId,
    });

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    await Invitation.deleteMany({
      trip: trip._id,
    });

    await Trip.findByIdAndDelete(trip._id);

    return res.status(200).json({
      message: "Trip and associated invitations deleted successfully",
    });
  } catch (error) {
    console.error("Delete trip error:", error.message);

    return res.status(500).json({
      message: "Unable to delete trip",
    });
  }
};
