import express from "express";
import { supabase } from "./supabase.js";

const app = express();
const PORT = 3001;

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

//temporary, shows that server can reach the database
app.get("/api/db-check", async (req, res) => {
  const { data, error } = await supabase.from("exercises").select("name");
  res.json({ data, error: error?.message ?? null });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
