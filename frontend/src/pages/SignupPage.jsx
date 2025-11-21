import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { signup } from "../features/auth/authSlice";
import { Link } from "react-router-dom";
import { useToast } from "../context/ToastProvider";

function SignupPage() {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);
  const { showToast } = useToast();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [verifyUrl, setVerifyUrl] = useState(null);

  const validate = () => {
    const e = {};

    if (!form.firstName.trim()) e.firstName = "First name is required";
    if (!form.lastName.trim()) e.lastName = "Last name is required";

    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email))
      e.email = "Enter a valid email";

    if (!form.password.trim()) e.password = "Password is required";
    else if (form.password.length < 6)
      e.password = "Password must be at least 6 characters";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    const res = await dispatch(signup(form));

    if (res.meta.requestStatus === "fulfilled") {
      setVerifyUrl(res.payload.verifyUrl);
      showToast({
        type: "success",
        message: "Account created. Please verify your email.",
      });
    } else {
      showToast({
        type: "error",
        message: res.payload || "Failed to create account",
      });
    }
  };

  return (
    <div className="app-shell">
      <div className="app-container">
        <div className="card">
          <div className="card-header">
            <h1 className="card-title">Create an account</h1>
            <p className="card-subtitle">
              Sign up to access the booking system.
            </p>
          </div>

          <form className="form" onSubmit={onSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="firstName">
                First Name
              </label>
              <input
                id="firstName"
                name="firstName"
                className="form-input"
                placeholder="John"
                value={form.firstName}
                onChange={onChange}
              />
              {errors.firstName && (
                <p className="feedback error">{errors.firstName}</p>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="lastName">
                Last Name
              </label>
              <input
                id="lastName"
                name="lastName"
                className="form-input"
                placeholder="Doe"
                value={form.lastName}
                onChange={onChange}
              />
              {errors.lastName && (
                <p className="feedback error">{errors.lastName}</p>
              )}
            </div>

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
              {errors.email && <p className="feedback error">{errors.email}</p>}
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
              {errors.password && (
                <p className="feedback error">{errors.password}</p>
              )}
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Creating account..." : "Sign up"}
            </button>
          </form>

          {verifyUrl && (
            <p className="feedback">
              For testing, open:{" "}
              <a className="link" href={verifyUrl}>
                verification link
              </a>
            </p>
          )}

          <p className="text-center text-muted" style={{ marginTop: "1rem" }}>
            Already have an account?{" "}
            <Link className="link" to="/login">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default SignupPage;
