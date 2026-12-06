const User = require("../../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

exports.registerUser = async (req, res) => {
  const firstName = typeof req.body.firstName === "string" ? req.body.firstName.trim() : "";
  const lastName = typeof req.body.lastName === "string" ? req.body.lastName.trim() : "";
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (!firstName || !lastName || !emailPattern.test(email)) {
    return res.status(400).json({ message: "Invalid registration data." });
  }

  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: "Password must be between 8 and 128 characters." });
  }

  try {
    const existingUser = await User.findOne({ email }).select("_id");

    if (existingUser) {
      return res.status(409).json({ message: "Email already registered." });
    }

    const newUser = new User({ firstName, lastName, email, password });
    await newUser.save();

    return res.status(201).json({ message: "Registration successful." });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email already registered." });
    }
    return res.status(500).json({ message: "Unable to register user." });
  }
};

exports.loginUser = async (req, res) => {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (!email || !password) {
    return res.status(400).json({ message: "Invalid email or password." });
  }

  try {
    const user = await User.findOne({ email }).select("+password");

    const isPasswordValid = user
      ? await bcrypt.compare(password, user.password)
      : false;

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
      issuer: "watchlist-app",
    });

    return res.status(200).json({ token });
  } catch (error) {
    return res.status(500).json({ message: "Unable to log in." });
  }
};
