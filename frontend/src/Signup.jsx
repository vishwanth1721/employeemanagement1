import { useState } from "react";
import "./Signup.css";

function Signup({ goLogin }) {
	const [form, setForm] = useState({
		name: "",
		mail: "",
		password: "",
		confirm: "",
		role: "User"
	});

	const signup = (e) => {
		e.preventDefault();

		if (form.password !== form.confirm) {
			alert("Password mismatch ❌");
			return;
		}

		fetch("http://localhost:3001/auth/signup", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: form.name,
				mail: form.mail,
				password: form.password,
				role: form.role
			})
		})
			.then(res => res.json())
			.then(() => {
				alert("Signup successful ✅");
				goLogin();
			});
	};

	return (
		<form className="signup-form" onSubmit={signup}>
			<h2 className="form-title">Create User</h2>

			<div className="form-group">
				<input
					className="form-input"
					placeholder="Name"
					value={form.name}
					onChange={e => setForm({ ...form, name: e.target.value })}
				/>
			</div>

			<div className="form-group">
				<input
					className="form-input"
					placeholder="Email"
					value={form.mail}
					onChange={e => setForm({ ...form, mail: e.target.value })}
				/>
			</div>

			<div className="form-group">
				<input
					className="form-input"
					type="password"
					placeholder="Password"
					value={form.password}
					onChange={e => setForm({ ...form, password: e.target.value })}
				/>
			</div>

			<div className="form-group">
				<input
					className="form-input"
					type="password"
					placeholder="Confirm Password"
					value={form.confirm}
					onChange={e => setForm({ ...form, confirm: e.target.value })}
				/>
			</div>

			<div className="form-group">
				<select
					className="form-input"
					value={form.role}
					onChange={e => setForm({ ...form, role: e.target.value })}
				>
					<option>User</option>
					<option>HR</option>
					<option>Manager</option>
				</select>
			</div>

			<div className="form-actions">
				<button className="btn primary" type="submit">Sign Up</button>
				<div className="muted-link">
					Already have an account? <span onClick={goLogin}>Login</span>
				</div>
			</div>
		</form>
	);
}

export default Signup;
