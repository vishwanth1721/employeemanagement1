const express = require("express");
const db = require("../db");
const router = express.Router();

router.get("/", (req, res) => {
  db.query("SELECT name, mail, role FROM Users", (err, result) => {
    if (err) return res.send(err);
    res.send(result);
  });
});

module.exports = router;
