import { useEffect, useState } from "react";
<h2>User List</h2>

function UserTable() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch("http://localhost:3001/users")
      .then(res => res.json())
      .then(data => setData(data));
  }, []);

  return (
    <table border="1">
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Role</th>
        </tr>
      </thead>
      <tbody>
        {data.map((user, i) => (
          <tr key={i}>
            <td>{user.name}</td>
            <td>{user.mail}</td>
            <td>{user.role}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default UserTable;
