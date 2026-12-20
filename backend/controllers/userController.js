import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Trip from "../models/Trip.js";
import Expense from "../models/Expense.js";
import PackingItem from "../models/PackingItem.js";

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, profileImage } = req.body;

    if (!name?.trim() || name.trim().length < 2) {
      return res.status(400).json({
        message: "Name must contain at least 2 characters",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        name: name.trim(),
        profileImage: profileImage?.trim() || "",
      },
      { new: true, runValidators: true },
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: "All password fields are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must contain at least 6 characters",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "New passwords do not match",
      });
    }

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Current password is incorrect",
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.status(200).json({
      message: "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteAccount = async (req, res) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        message: "Password is required to delete your account",
      });
    }

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Incorrect password",
      });
    }

    const trips = await Trip.find({ createdBy: req.userId }).select("_id");
    const tripIds = trips.map((trip) => trip._id);

    await Promise.all([
      Expense.deleteMany({
        $or: [{ user: req.userId }, { trip: { $in: tripIds } }],
      }),
      PackingItem.deleteMany({
        $or: [{ user: req.userId }, { trip: { $in: tripIds } }],
      }),
      Trip.deleteMany({ createdBy: req.userId }),
      User.findByIdAndDelete(req.userId),
    ]);

    res.status(200).json({
      message: "Account and associated data deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
