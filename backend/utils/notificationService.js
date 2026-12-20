import Notification from "../models/Notification.js";
import { getIO } from "../config/socket.js";

export const createNotification = async (data) => {
  const notification = await Notification.create(data);
  const io = getIO();

  console.log("NOTIFICATION SAVED:", notification.message);
  console.log("RECIPIENT:", notification.recipient.toString());

  if (io) {
    io.to(`user:${notification.recipient}`).emit(
      "notification:new",
      notification,
    );
    console.log("NOTIFICATION EMITTED TO:", `user:${notification.recipient}`);
  }

  return notification;
};

export const createNotifications = async (notifications) => {
  if (!notifications.length) return [];

  const createdNotifications = await Notification.insertMany(notifications);
  const io = getIO();

  if (io) {
    createdNotifications.forEach((notification) => {
      io.to(`user:${notification.recipient}`).emit(
        "notification:new",
        notification,
      );

      if (notification.trip) {
        io.to(`user:${notification.recipient}`).emit("trip:update", {
          tripId: notification.trip.toString(),
        });
      }
    });
  }

  return createdNotifications;
};
