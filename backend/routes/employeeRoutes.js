const express = require("express");
const db = require("../db");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");
const router = express.Router();

/* GET all employees (public) */
router.get("/", (req, res) => {
  db.query("SELECT * FROM Employee", (err, result) => {
    if (err) return res.status(500).send(err);
    res.json(result);
  });
});

/* ADD employee (HR & Manager only) */
router.post("/add", verifyToken, requireRole("HR", "Manager"), (req, res) => {
  const { name, phone, email, address } = req.body;

  console.log("[POST /employees/add] body:", req.body);

  const sql =
    "INSERT INTO Employee (name, phone, email, address) VALUES (?, ?, ?, ?)";

  db.query(sql, [name, phone, email, address], (err, result) => {
    if (err) {
      console.error("[DB ERROR]", err);
      return res.status(500).json({ message: "DB insert failed", error: err && err.message });
    }

    res.json({ message: "Employee added successfully 💖", id: result.insertId });
  });
});

/* ADD employee (public) - convenience endpoint for development or unauthenticated adds */
router.post("/add-public", (req, res) => {
  const { name, phone, email, address } = req.body;

  const sql =
    "INSERT INTO Employee (name, phone, email, address) VALUES (?, ?, ?, ?)";

  db.query(sql, [name, phone, email, address], (err, result) => {
    if (err) {
      console.error("[DB ERROR public add]", err);
      return res.status(500).json({ message: "DB insert failed", error: err && err.message });
    }

    res.json({ message: "Employee added successfully (public) 💖", id: result.insertId });
  });
});

// UPDATE employee (HR & Manager only)
router.put("/:id", verifyToken, requireRole("HR", "Manager"), (req, res) => {
  const { name, phone, email, address } = req.body;
  const { id } = req.params;

  const sql =
    "UPDATE Employee SET name=?, phone=?, email=?, address=? WHERE emp_id=?";

  db.query(sql, [name, phone, email, address, id], (err) => {
    if (err) return res.status(500).send(err);
    res.json({ message: "Employee updated" });
  });
});

// DELETE employee (HR & Manager only)
router.delete("/:id", verifyToken, requireRole("HR", "Manager"), (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM Employee WHERE emp_id=?", [id], (err) => {
    if (err) return res.status(500).send(err);
    res.json({ message: "Employee deleted" });
  });
});

module.exports = router;
