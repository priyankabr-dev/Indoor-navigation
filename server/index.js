// backend/index.js
import express from "express";
import fs from "fs";
import path from "path";
import cors from "cors";

const app = express();
const PORT = 5000;

app.use(cors()); // Allow frontend requests
app.use(express.json()); // Parse JSON body

const dataFile = path.join(process.cwd(), "rooms.json");

// Ensure rooms.json exists
if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, JSON.stringify({ vertices: [], edges: [] }, null, 2));
}

// Helper: read JSON data
function readData() {
  try {
    const raw = fs.readFileSync(dataFile, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading rooms.json:", err);
    return { vertices: [], edges: [] };
  }
}

// Helper: write JSON data
function writeData(data) {
  try {
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Error writing rooms.json:", err);
  }
}

// GET all rooms
app.get("/rooms", (req, res) => {
  const data = readData();
  res.json(data);
});

// POST add new room
app.post("/rooms", (req, res) => {
  const { id, objectName, cx, cy } = req.body;
  console.log("POST /rooms body:", req.body);

  if (!id || !objectName || cx === undefined || cy === undefined) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const data = readData();

  // Check duplicate
  const exists = data.vertices.find((v) => v.id === id);
  if (exists) {
    return res.status(409).json({ error: "Room with this ID already exists" });
  }

  // Add new room
  data.vertices.push({ id, objectName, cx, cy });

  // Connect to corridor node c1 if exists
  const corridorNode = data.vertices.find((v) => v.id === "c1");
  if (corridorNode) {
    data.edges.push({ id: `e-${id}-c1`, from: id, to: "c1" });
  }

  writeData(data);

  res.status(201).json({ message: "Room added successfully", room: { id, objectName, cx, cy } });
});

// Optional: GET specific room
app.get("/rooms/:id", (req, res) => {
  const data = readData();
  const room = data.vertices.find((v) => v.id === req.params.id);
  if (!room) return res.status(404).json({ error: "Room not found" });
  res.json(room);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
