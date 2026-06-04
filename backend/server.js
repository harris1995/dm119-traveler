// ============================================================
//  DM119 Turbofan — Build & Inspection Traveler API
//  Node.js + Express + Supabase (Postgres)
// ============================================================
//
//  Endpoints:
//    GET    /                  → health check
//    GET    /api/travelers     → list all travelers (instructor view)
//    GET    /api/travelers/:id → fetch one full traveler record
//    POST   /api/travelers     → create / save a traveler
//    DELETE /api/travelers/:id → remove a traveler
//
//  A "traveler" is the full inspection record the frontend builds:
//  technician info, step completion, FOD gate status, teardown log,
//  and a list of discrepancies. We store it as one JSON document
//  plus a few indexed columns we want to query/sort on.
// ============================================================

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const app = express();
app.use(express.json({ limit: "1mb" }));

// ---- CORS ---------------------------------------------------
// In production, lock this to your real frontend URL via the
// FRONTEND_ORIGIN env var. We default to "*" so it works the
// moment you deploy, then you can tighten it.
const allowedOrigin = process.env.FRONTEND_ORIGIN || "*";
app.use(cors({ origin: allowedOrigin }));

// ---- Supabase client ---------------------------------------
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY; // service role key (server-side only)

if (!supabaseUrl || !supabaseKey) {
  console.warn(
    "⚠  SUPABASE_URL / SUPABASE_SERVICE_KEY not set. " +
    "Server will start and the health check will work, but " +
    "database routes return 503 until you add them."
  );
}
// Only build the client when env vars exist, so the server can boot
// (and pass health checks) before the database is wired up.
const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

// Guard used by every DB route.
function requireDb(res) {
  if (!supabase) {
    res.status(503).json({ error: "Database not configured on the server yet." });
    return false;
  }
  return true;
}

const TABLE = "travelers";

// ---- Health check ------------------------------------------
app.get("/", (_req, res) => {
  res.json({
    service: "DM119 Traveler API",
    status: "ok",
    time: new Date().toISOString(),
  });
});

// ---- List all travelers (instructor dashboard) -------------
app.get("/api/travelers", async (_req, res) => {
  if (!requireDb(res)) return;
  const { data, error } = await supabase
    .from(TABLE)
    .select("id, technician, team, traveler_date, steps_done, steps_total, fod_clear, discrepancy_count, created_at")
    .order("created_at", { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// ---- Fetch one full traveler -------------------------------
app.get("/api/travelers/:id", async (req, res) => {
  if (!requireDb(res)) return;
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .eq("id", req.params.id)
    .single();

  if (error) return res.status(404).json({ error: "Traveler not found" });
  res.json(data);
});

// ---- Create / save a traveler ------------------------------
app.post("/api/travelers", async (req, res) => {
  if (!requireDb(res)) return;
  const b = req.body || {};

  // Basic validation — a real shop record must name who built it.
  if (!b.technician || !String(b.technician).trim()) {
    return res.status(400).json({ error: "technician name is required" });
  }

  const row = {
    technician: String(b.technician).trim(),
    team: b.team ? String(b.team).trim() : null,
    traveler_date: b.traveler_date || new Date().toISOString().slice(0, 10),
    steps_done: Number(b.steps_done) || 0,
    steps_total: Number(b.steps_total) || 0,
    fod_clear: Boolean(b.fod_clear),
    discrepancy_count: Array.isArray(b.discrepancies) ? b.discrepancies.length : 0,
    discrepancies: b.discrepancies || [],
    record: b.record || {},          // full nested state from the frontend
  };

  const { data, error } = await supabase
    .from(TABLE)
    .insert(row)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

// ---- Delete a traveler -------------------------------------
app.delete("/api/travelers/:id", async (req, res) => {
  if (!requireDb(res)) return;
  const { error } = await supabase.from(TABLE).delete().eq("id", req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ deleted: req.params.id });
});

// ---- Start --------------------------------------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`DM119 Traveler API listening on :${PORT}`));
