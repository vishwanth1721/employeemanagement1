import { useState, useEffect } from "react";
import "./App.css";
import Navbar from "./Navbar";
import EmployeeTable from "./EmployeeTable";
import AddEmployee from "./AddEmployee";
import Login from "./Login";
import Signup from "./Signup";


function App() {
  const [page, setPage] = useState("login"); // login | signup | employee | addEmployee
  const [user, setUser] = useState(null);    // { name, role }

  /* ================= AUTO LOGIN (OPTIONAL) ================= */
  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const name = localStorage.getItem("name");

    if (token && role) {
      setUser({ name, role });
      setPage("employee");
    }
  }, []);

  /* ================= LOGOUT ================= */
  const logout = () => {
    localStorage.clear();
    setUser(null);
    setPage("login");
  };

  /* ================= RENDER ================= */
  return (
    <div>
      {/* Navbar only after login */}
      {user && (
        <Navbar
          setPage={setPage}
          user={user}
          logout={logout}
        />
      )}

      <div style={{ padding: "20px" }}>
        {/* LOGIN */}
        {page === "login" && (
          <Login
            setUser={(data) => {
              setUser({ name: data.name, role: data.role });
              localStorage.setItem("token", data.token);
              localStorage.setItem("role", data.role);
              localStorage.setItem("name", data.name);
              setPage("employee");
            }}
            goSignup={() => setPage("signup")}
          />
        )}

        {/* SIGNUP */}
        {page === "signup" && (
          <Signup goLogin={() => setPage("login")} />
        )}

        {/* EMPLOYEE LIST – ALL ROLES */}
        {page === "employee" && user && (
          <EmployeeTable user={user} setPage={setPage} />
        )}

        {/* ADD EMPLOYEE – HR & MANAGER ONLY */}
        {page === "addEmployee" &&
          user &&
          user.role !== "User" && (
            <AddEmployee setPage={setPage} />
          )}
      </div>
    </div>
  );
}

export default App;
