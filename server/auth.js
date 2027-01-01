import process from "node:process";
import { Router } from "express";
import { createSupabase } from "./supabase.js";

const YEAR = 365 * 24 * 60 * 60 * 1000;

const cookie = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/api",
};

function saveLogin(res, session) {
  const accessAge = (session.expires_in - 60) * 1000;
  res.cookie("access", session.access_token, { ...cookie, maxAge: accessAge });
  res.cookie("refresh", session.refresh_token, { ...cookie, maxAge: YEAR });
}

function clearLogin(res) {
  res.clearCookie("access", cookie);
  res.clearCookie("refresh", cookie);
}

//supabase answered no as opposed to not answering at all
const isRefused = (error) => [400, 401, 403].includes(error.status);

// Who is asking? Returns { id, email, token } or null when logged out
export async function readUser(req, res) {
  const { auth } = createSupabase();
  let token = req.cookies.access;

  if (!token && req.cookies.refresh) {
    const { data, error } = await auth.refreshSession({
      refresh_token: req.cookies.refresh,
    });
    if (error && !isRefused(error)) throw error;
    if (error) {
      clearLogin(res);
      return null;
    }
    saveLogin(res, data.session);
    token = data.session.access_token;
  }
  if (!token) return null;

  const { data, error } = await auth.getClaims(token);
  if (error && !isRefused(error)) throw error;
  if (error) {
    clearLogin(res);
    return null;
  }
  return { id: data.claims.sub, email: data.claims.email, token };
}

export const authRoutes = Router();

authRoutes.get("/me", async (req, res) => {
  const user = await readUser(req, res);
  res.json({ user: user && { id: user.id, email: user.email } });
});

authRoutes.post("/signup", async (req, res) => {
  const { email, password } = req.body;
  const { data, error } = await createSupabase().auth.signUp({
    email,
    password,
  });
  if (error) return res.status(400).json({ error: error.message });
  if (!data.session) return res.json({ user: null, confirmEmail: true });
  saveLogin(res, data.session);
  res.json({ user: { id: data.user.id, email: data.user.email } });
});

authRoutes.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const { data, error } = await createSupabase().auth.signInWithPassword({
    email,
    password,
  });
  if (error) return res.status(400).json({ error: error.message });
  saveLogin(res, data.session);
  res.json({ user: { id: data.user.id, email: data.user.email } });
});

authRoutes.post("/logout", async (req, res) => {
  const token = req.cookies.access;
  if (token) await createSupabase().auth.admin.signOut(token, "local");
  clearLogin(res);
  res.json({ user: null });
});
