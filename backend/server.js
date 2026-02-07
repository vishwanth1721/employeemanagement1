require('dotenv').config();
const express = require("express");
const cors = require("cors");
const db = require("./db");
const authRoutes = require("./routes/authRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/auth", authRoutes);
app.use("/employees", employeeRoutes);
app.use("/users", userRoutes);

app.listen(PORT, () => {
  console.log(`=================================`);
  console.log(`Server running on http://localhost:${PORT} 🚀`);
  console.log(`=================================`);
});
