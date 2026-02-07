import { useEffect, useState } from "react";

function EmployeeTable({ user }) {
  const [data, setData] = useState([]);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: ""
  });

  const loadEmployees = () => {
    fetch("http://localhost:3001/employees")
      .then(res => res.json())
      .then(data => setData(data));
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const startEdit = (emp) => {
    setEditId(emp.emp_id);
    setForm(emp);
  };

  const saveEdit = () => {
    fetch(`http://localhost:3001/employees/${editId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`
      },
      body: JSON.stringify(form)
    }).then(() => {
      setEditId(null);
      loadEmployees();
    });
  };

  const deleteEmp = (id) => {
    if (!window.confirm("Delete this employee?")) return;

    fetch(`http://localhost:3001/employees/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    }).then(() => loadEmployees());
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom:12 }}>
        <h2 style={{ margin:0 }}>Employee List</h2>
      </div>

      <div className="employee-card">
      <table className="employee-table" cellPadding="8">
        <thead>
          <tr>
            <th>Name</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Address</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {data.map(emp => (
            <tr key={emp.emp_id}>
              <td>
                {editId === emp.emp_id ? (
                  <input
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                  />
                ) : emp.name}
              </td>

              <td>
                {editId === emp.emp_id ? (
                  <input
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                  />
                ) : emp.phone}
              </td>

              <td>
                {editId === emp.emp_id ? (
                  <input
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                  />
                ) : emp.email}
              </td>

              <td>
                {editId === emp.emp_id ? (
                  <input
                    value={form.address}
                    onChange={e => setForm({ ...form, address: e.target.value })}
                  />
                ) : emp.address}
              </td>

              <td>
                {editId === emp.emp_id ? (
                  <>
                    <button className="action-btn edit" onClick={saveEdit}>Save</button>
                    <button className="action-btn" onClick={() => setEditId(null)}>Cancel</button>
                  </>
                ) : (
                  <>
                    {user && user.role !== "User" ? (
                      <>
                        <button className="action-btn edit" onClick={() => startEdit(emp)}>Edit</button>
                        <button className="action-btn delete" onClick={() => deleteEmp(emp.emp_id)}>Delete</button>
                      </>
                    ) : (
                      <span className="no-actions">No actions</span>
                    )}
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  );
}

export default EmployeeTable;
