import { useState } from "react";
import "./AddEmployee.css";

function AddEmployee({ setPage }) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: ""
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault(); // 🔥 THIS IS THE FIX
    const token = localStorage.getItem("token");
    const url = token
      ? "http://localhost:3001/employees/add"
      : "http://localhost:3001/employees/add-public"; // fallback when not logged in

    const headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;

    fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(form)
    })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw body;
        return body;
      })
      .then(() => {
        alert("Employee Added Successfully ✅");
        setForm({ name: "", phone: "", email: "", address: "" });
      })
      .catch((err) => {
        console.error(err);
        const msg = (err && err.message) || "Request failed";
        alert(`Add failed: ${msg}`);
      });

  };

  return (
    <form className="add-employee-form" onSubmit={handleSubmit}>
      <h2 className="form-title">Add Employee</h2>

      <div className="form-group">
        <input
          className="form-input"
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <input
          className="form-input"
          name="phone"
          placeholder="Phone"
          value={form.phone}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <input
          className="form-input"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <input
          className="form-input"
          name="address"
          placeholder="Address"
          value={form.address}
          onChange={handleChange}
        />
      </div>

      <div className="form-actions">
        <button className="btn primary" type="submit">Add Employee</button>
        <button
          className="btn secondary"
          type="button"
          onClick={() => setPage && setPage("signup")}
        >
          Add User
        </button>
      </div>
    </form>
  );
}

export default AddEmployee;
