const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  name: String,
  organizer: String,
  location: String,
  dateTime: Date,
  description: String,
  capacity: Number,
  availableSeats: Number,
  category: String,
});

module.exports = mongoose.model("Event", eventSchema);
