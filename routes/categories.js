const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();

const dbPath = path.join(__dirname, "../db.json");

function readDB() {
  const data = fs.readFileSync(dbPath, "utf-8");
  return JSON.parse(data);
}

function writeDB(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

router.get("/", (req, res) => {
  const { name } = req.query;
  const db = readDB();
  let categories = db.categories;

  if (name) {
    categories = categories.filter((c) =>
      c.name.toLowerCase().includes(name.toLowerCase()),
    );
  }

  res.json(categories);
});

router.get("/slug/:slug", (req, res) => {
  const db = readDB();
  const category = db.categories.find((c) => c.slug === req.params.slug);

  if (!category) {
    return res.status(404).json({ message: "Category not found" });
  }

  res.json(category);
});

router.get("/:id", (req, res) => {
  const db = readDB();
  const id = parseInt(req.params.id);

  const category = db.categories.find((c) => c.id === id);

  if (!category) {
    return res.status(404).json({ message: "Category not found" });
  }

  res.json(category);
});

router.post("/", (req, res) => {
  const db = readDB();

  const newCategory = {
    id: db.categories.length
      ? Math.max(...db.categories.map((c) => c.id)) + 1
      : 1,
    ...req.body,
  };

  db.categories.push(newCategory);
  writeDB(db);

  res.json(newCategory);
});

router.put("/:id", (req, res) => {
  const db = readDB();
  const id = parseInt(req.params.id);

  const index = db.categories.findIndex((c) => c.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Not found" });
  }

  db.categories[index] = {
    ...db.categories[index],
    ...req.body,
  };

  writeDB(db);

  res.json(db.categories[index]);
});

router.delete("/:id", (req, res) => {
  const db = readDB();
  const id = parseInt(req.params.id);

  const index = db.categories.findIndex((c) => c.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Not found" });
  }

  db.categories.splice(index, 1);
  writeDB(db);

  res.json({ message: "Deleted successfully" });
});

router.get("/:id/products", (req, res) => {
  const db = readDB();
  const id = parseInt(req.params.id);

  const result = (db.products || []).filter((p) => p.categoryId === id);

  res.json(result);
});

module.exports = router;
