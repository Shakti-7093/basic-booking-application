const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const { hasOverlap, createBooking } = require("../models/bookingModel");

const router = express.Router();

function getTimeRange(bookingType, bookingSlot, fromTime, toTime) {
  if (bookingType === "FULL_DAY") {
    return { startTime: "00:00:00", endTime: "23:59:59" };
  }

  if (bookingType === "HALF_DAY") {
    if (bookingSlot === "FIRST_HALF") {
      return { startTime: "09:00:00", endTime: "13:00:00" };
    } else if (bookingSlot === "SECOND_HALF") {
      return { startTime: "13:00:00", endTime: "17:00:00" };
    } else {
      throw new Error("Booking slot is required for HALF_DAY");
    }
  }

  if (bookingType === "CUSTOM") {
    if (!fromTime || !toTime) {
      throw new Error("fromTime and toTime are required for CUSTOM");
    }
    return { startTime: fromTime, endTime: toTime };
  }

  throw new Error("Invalid booking type");
}

router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      customerName,
      customerEmail,
      bookingDate,
      bookingType,
      bookingSlot,
      fromTime,
      toTime,
    } = req.body;

    if (!customerName || !customerEmail || !bookingDate || !bookingType) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const { startTime, endTime } = getTimeRange(
      bookingType,
      bookingSlot,
      fromTime,
      toTime
    );

    const conflict = await hasOverlap({
      bookingDate,
      startTime,
      endTime,
    });

    if (conflict) {
      return res.status(409).json({
        message: "Booking overlaps with an existing booking",
      });
    }

    const bookingId = await createBooking({
      customerName,
      customerEmail,
      bookingDate,
      bookingType,
      bookingSlot: bookingType === "HALF_DAY" ? bookingSlot : null,
      startTime,
      endTime,
    });

    return res.status(201).json({
      message: "Booking created successfully",
      bookingId,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
});

module.exports = router;