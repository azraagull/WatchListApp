require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const { connectToDatabase } = require("./src/config/database.js");

const actorRoute = require("./src/api/routes/actors.js");
const movieRoute = require("./src/api/routes/movies.js");
const categoryRoute = require("./src/api/routes/categories.js");
const tvShowRoute = require("./src/api/routes/tvShows.js");
const userRoute = require("./src/api/routes/users.js");

const requiredEnv = ["MONGODB_URI", "JWT_SECRET"];
const missingEnv = requiredEnv.filter((name) => !process.env[name]);

if (missingEnv.length > 0) {
  throw new Error(`Missing required environment variables: ${missingEnv.join(", ")}`);
}

const app = express();
const port = process.env.PORT || 5500;

app.disable("x-powered-by");
app.use(helmet());
app.use(express.json({ limit: "32kb" }));

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim());

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Origin not allowed by CORS"));
    }
  },
  methods: ["GET", "POST"],
}));

app.use("/api", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
}));

app.use("/api/login", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
}));

app.use("/api", actorRoute);
app.use("/api", movieRoute);
app.use("/api", categoryRoute);
app.use("/api", tvShowRoute);
app.use("/api", userRoute);

connectToDatabase();

app.listen(port, () => {
  console.log(`Server running on port ${port}.`);
});
