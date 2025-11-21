import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { login } from "../features/auth/authSlice";
import { useNavigate, Link } from "react-router-dom";
import { useToast } from "../context/ToastProvider";

function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, user } = useSelector((state) => state.auth);
  const { showToast } = useToast();
  const [form, setForm] = useState({ email: "", password: "" });

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      showToast({
        type: "error",
        message: "Email and password are required",
      });
      return;
    }
    const res = await dispatch(login(form));
    if (res.meta.requestStatus === "fulfilled") {
      navigate("/booking");
      showToast({
        type: "success",
        message: "Logged in successfully",
      });
    } else {
      showToast({
        type: "error",
        message: res.payload || "Failed to login",
      });
    }
  };

  useEffect(() => {
    if (user) {
      navigate("/booking");
    }
  }, [user, navigate]);

  return (
    <div className="app-shell">
      <div className="app-container">
        <div className="app-header-spacer" />
        <div className="card">
          <div className="card-header">
            <h1 className="card-title">Welcome back</h1>
            <p className="card-subtitle">
              Log in to manage and create bookings.
            </p>
          </div>

          <form className="form" onSubmit={onSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={form.email}
                onChange={onChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={form.password}
                onChange={onChange}
              />
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          <p className="text-center text-muted" style={{ marginTop: "1rem" }}>
            Don&apos;t have an account?{" "}
            <Link className="link" to="/signup">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;