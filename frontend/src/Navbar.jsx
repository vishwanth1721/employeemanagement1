import { useState } from "react";

function Navbar({ setPage, user, logout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div style={styles.navbar}>
      {/* Left: Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <h3 style={styles.title}>Employee Management</h3>
        {user && (
          <div style={{ color: '#cfe8ff', fontSize: 14 }}>
            Hi, <strong style={{ color: '#fff' }}>{user.name}</strong> • {user.role}
          </div>
        )}
      </div>

      {/* Right: Hamburger Icon */}
      <div>
        <div
          style={styles.hamburger}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </div>

        {/* Dropdown Menu */}
        {menuOpen && (
          <div style={styles.dropdown}>
            <div
              style={styles.item}
              onClick={() => {
                setPage("employee");
                setMenuOpen(false);
              }}
            >
              Employee List
            </div>

            <div
              style={styles.item}
              onClick={() => {
                setPage("users");
                setMenuOpen(false);
              }}
            >
              Users List
            </div>

            {user && user.role !== "User" && (
              <div
                style={styles.item}
                onClick={() => {
                  setPage("addEmployee");
                  setMenuOpen(false);
                }}
              >
                ➕ Add Employee
              </div>
            )}

            {user && (
              <div style={styles.item} onClick={() => { logout(); setMenuOpen(false); }}>
                Logout
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  navbar: {
    backgroundColor: "#1f1f1f",
    color: "white",
    padding: "15px 25px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    position: "relative"
  },
  title: {
    margin: 0,
    fontWeight: "bold"
  },
  hamburger: {
    fontSize: "26px",
    cursor: "pointer",
    userSelect: "none"
  },
  dropdown: {
    position: "absolute",
    top: "60px",
    right: "20px",
    backgroundColor: "#ffffff",
    color: "#000",
    minWidth: "180px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
    borderRadius: "6px",
    overflow: "hidden",
    zIndex: 1000
  },
  item: {
    padding: "12px 18px",
    cursor: "pointer",
    borderBottom: "1px solid #eee"
  }
};

export default Navbar;
