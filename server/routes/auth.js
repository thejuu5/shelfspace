import express from "express";
import bcrypt from "bcryptjs";
import passport from "passport";
import { connectDB } from "../db.js";

const router = express.Router();

router.post("/signup", async (req, res) => {
  try {
    const { firstName, lastName, password } = req.body;
    const email =
      typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    const nameRegex = /^[A-Za-z][A-Za-z\s'-]{0,49}$/;
    const first = typeof firstName === "string" ? firstName.trim() : "";
    const last = typeof lastName === "string" ? lastName.trim() : "";
    if (!nameRegex.test(first)) {
      return res.status(400).json({
        error:
          "First name is required (letters, spaces, hyphens and apostrophes only, up to 50 characters)",
      });
    }
    if (!nameRegex.test(last)) {
      return res.status(400).json({
        error:
          "Last name is required (letters, spaces, hyphens and apostrophes only, up to 50 characters)",
      });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res
        .status(400)
        .json({ error: "Please enter a valid email address" });
    }
    if (!password || password.length < 8) {
      return res
        .status(400)
        .json({ error: "Password must be at least 8 characters" });
    }

    const db = await connectDB();
    const existing = await db.collection("users").findOne({ email });
    if (existing)
      return res.status(409).json({ error: "Email already in use" });

    const passwordHash = await bcrypt.hash(password, 10);
    await db.collection("users").insertOne({
      firstName: first,
      lastName: last,
      email,
      passwordHash,
      createdAt: new Date(),
    });

    res.status(201).json({ email, firstName: first, lastName: last });
  } catch {
    res.status(500).json({ error: "Signup failed" });
  }
});

router.post("/login", passport.authenticate("local"), (req, res) => {
  res.json({ email: req.user.email });
});

router.post("/logout", (req, res) => {
  req.logout((err) => {
    if (err) return res.status(500).json({ error: "Logout failed" });
    res.json({ message: "Logged out" });
  });
});

router.get("/me", (req, res) => {
  if (!req.isAuthenticated())
    return res.status(401).json({ error: "Not logged in" });
  res.json({ email: req.user.email, firstName: req.user.firstName });
});

export default router;
