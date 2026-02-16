const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("./models/User");
const Event = require("./models/Event");
const Registration = require("./models/Registration");
const auth = require("./middleware/auth");

const app = express();

app.use(express.json());
app.use(cors());

mongoose
  .connect("mongodb+srv://vasavi:vasavi@cluster0.4bevg.mongodb.net/eventDB")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
    });

    await user.save();

    res.json({ message: "User registered successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error in registration" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid password" });

    const token = jwt.sign({ id: user._id }, "secretkey", {
      expiresIn: "1d",
    });

    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: "Login failed" });
  }
});

app.get("/api/events", async (req, res) => {
  try {
    const search = req.query.search || "";
    let query = {};

    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    const events = await Event.find(query).sort({ dateTime: 1 });
    res.json(events);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching events" });
  }
});

app.post("/api/events/:id/register", auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (event.availableSeats <= 0) {
      return res.status(400).json({ message: "No seats available" });
    }

    const alreadyRegistered = await Registration.findOne({
      user: req.user.id,
      event: event._id,
    });

    if (alreadyRegistered) {
      return res.status(400).json({ message: "Already registered" });
    }

    await Registration.create({
      user: req.user.id,
      event: event._id,
    });

    event.availableSeats -= 1;
    await event.save();

    res.json({ message: "Registered successfully" });
  } catch (err) {
    res.status(500).json({ message: "Registration failed" });
  }
});

app.delete("/api/events/:id/cancel", auth, async (req, res) => {
  try {
    const registration = await Registration.findOneAndDelete({
      user: req.user.id,
      event: req.params.id,
    });

    if (!registration) {
      return res.status(400).json({ message: "Not registered" });
    }

    const event = await Event.findById(req.params.id);
    event.availableSeats += 1;
    await event.save();

    res.json({ message: "Cancelled successfully" });
  } catch (err) {
    res.status(500).json({ message: "Cancel failed" });
  }
});

app.get("/api/dashboard/my-events", auth, async (req, res) => {
  try {
    const registrations = await Registration.find({
      user: req.user.id,
    }).populate("event");

    const now = new Date();

    const upcoming = registrations.filter((r) => r.event.dateTime > now);
    const past = registrations.filter((r) => r.event.dateTime <= now);

    res.json({ upcoming, past });
  } catch (err) {
    res.status(500).json({ message: "Error loading dashboard" });
  }
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
