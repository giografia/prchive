import cookieParser from "cookie-parser";
import express from "express";
import { authRoutes } from "./auth.js";

const app = express();
const PORT = 3001;

app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.use("/api", authRoutes);

//any error that a route didnt handle ends up here
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res
    .status(500)
    .json({ error: "Something went wrong. Try again in a moment." });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
