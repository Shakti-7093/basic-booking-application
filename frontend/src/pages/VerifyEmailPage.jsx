import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useSearchParams, Link } from "react-router-dom";
import { useToast } from "../context/ToastProvider";
import { SuccessIcon, ErrorIcon } from "../components/VerifyIcons";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const { showToast } = useToast();

  const [status, setStatus] = useState("loading");
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    async function verify() {
      if (!token) {
        setStatus("error");
        showToast({
          type: "error",
          message: "Invalid verification link",
        });
        return;
      }

      try {
        const res = await axios.get(`${API_BASE}/auth/verify-email`, {
          params: { token },
        });

        setStatus("success");
        showToast({
          type: "success",
          message: res.data.message || "Email verified",
        });
      } catch (err) {
        setStatus("error");
        showToast({
          type: "error",
          message: err.response?.data?.message || "Verification failed",
        });
      }
    }

    verify();
  }, [token, showToast]);

  return (
    <div
      style={{
        height: "100vh",
        width: "100vw",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f3f4f6",
        padding: "1rem",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          background: "#ffffff",
          padding: "2rem",
          borderRadius: "1rem",
          textAlign: "center",
          boxShadow: "0 12px 30px rgba(0,0,0,0.1)",
        }}
      >
        <div style={{ marginBottom: "1.5rem" }}>
          {status === "success" && <SuccessIcon />}
          {status === "error" && <ErrorIcon />}
          {status === "loading" && (
            <div
              style={{
                width: 55,
                height: 55,
                borderRadius: "50%",
                border: "4px solid #ddd",
                borderTop: "4px solid #2563eb",
                animation: "spin 1s linear infinite",
                margin: "0 auto",
              }}
            />
          )}
        </div>

        <h2 style={{ marginBottom: "0.5rem" }}>
          {status === "success" && "Email Verified!"}
          {status === "error" && "Verification Failed"}
          {status === "loading" && "Verifying Email..."}
        </h2>

        <p style={{ marginBottom: "1.5rem", color: "#6b7280" }}>
          {status === "success" &&
            "Your email has been successfully verified. You can now log in."}
          {status === "error" && "The verification link is invalid or expired."}
          {status === "loading" && "Please wait a moment..."}
        </p>

        <Link
          to="/login"
          style={{
            marginTop: "1rem",
            padding: "0.7rem 1.5rem",
            background: "#2563eb",
            color: "#fff",
            textDecoration: "none",
            borderRadius: "50px",
            display: "inline-block",
            fontWeight: 600,
            boxShadow: "0 5px 15px rgba(37,99,235,0.3)",
          }}
        >
          Go to Login
        </Link>
      </div>

      <style>
        {`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        `}
      </style>
    </div>
  );
}

export default VerifyEmailPage;
