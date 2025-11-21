import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  createBooking,
  clearBookingState,
} from "../features/bookings/bookingSlice";
import { useToast } from "../context/ToastProvider";
import { SuccessIcon, ErrorIcon } from "../components/VerifyIcons";

const initialForm = {
  customerName: "",
  customerEmail: "",
  bookingDate: "",
  bookingType: "FULL_DAY",
  bookingSlot: "FIRST_HALF",
  fromTime: "",
  toTime: "",
};

function BookingPage() {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.bookings);
  const { showToast } = useToast();
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState("idle"); // idle | success | error

  const resetTimeoutRef = useRef(null);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    return () => {
      dispatch(clearBookingState());
      if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    };
  }, [dispatch]);

  const startStatusTimeout = () => {
    if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    resetTimeoutRef.current = setTimeout(() => {
      setStatus("idle");
    }, 10000); // 10 seconds
  };

  const handleShowFormNow = () => {
    if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    setStatus("idle");
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    // simple FE validation -> toast
    if (!form.customerName || !form.customerEmail || !form.bookingDate) {
      showToast({
        type: "error",
        message: "Customer name, email and date are required.",
      });
      return;
    }

    if (form.bookingType === "HALF_DAY" && !form.bookingSlot) {
      showToast({
        type: "error",
        message: "Booking slot is required for half-day booking.",
      });
      return;
    }

    if (form.bookingType === "CUSTOM") {
      if (!form.fromTime || !form.toTime) {
        showToast({
          type: "error",
          message: "From and To time are required for custom booking.",
        });
        return;
      }
      if (form.fromTime >= form.toTime) {
        showToast({
          type: "error",
          message: "From time must be earlier than To time.",
        });
        return;
      }
    }

    const payload = {
      customerName: form.customerName,
      customerEmail: form.customerEmail,
      bookingDate: form.bookingDate,
      bookingType: form.bookingType,
      bookingSlot: form.bookingType === "HALF_DAY" ? form.bookingSlot : null,
      fromTime: form.bookingType === "CUSTOM" ? form.fromTime : null,
      toTime: form.bookingType === "CUSTOM" ? form.toTime : null,
    };

    const token = localStorage.getItem("token");

    const res = await dispatch(createBooking({ data: payload, token }));

    if (res.meta.requestStatus === "fulfilled") {
      setForm(initialForm);
      setStatus("success");
      showToast({
        type: "success",
        message: res.payload?.message || "Booking created successfully.",
      });
      startStatusTimeout();
    } else {
      setForm(initialForm); // as per your requirement, reset even on error
      setStatus("error");
      showToast({
        type: "error",
        message: res.payload || "Failed to create booking.",
      });
      startStatusTimeout();
    }
  };

  const showSlot = form.bookingType === "HALF_DAY";
  const showTime = form.bookingType === "CUSTOM";

  return (
    <div className="app-shell">
      <div className="app-container">
        <div className="card">
          <div className="card-header">
            <h1 className="card-title">Booking Form</h1>
            <p className="card-subtitle">
              Create a new booking. Overlapping slots are automatically blocked.
            </p>
          </div>

          {status === "idle" ? (
            <form className="form" onSubmit={onSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="customerName">
                  Customer Name
                </label>
                <input
                  id="customerName"
                  name="customerName"
                  className="form-input"
                  placeholder="Customer full name"
                  value={form.customerName}
                  onChange={onChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="customerEmail">
                  Customer Email
                </label>
                <input
                  id="customerEmail"
                  name="customerEmail"
                  type="email"
                  className="form-input"
                  placeholder="customer@example.com"
                  value={form.customerEmail}
                  onChange={onChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="bookingDate">
                  Booking Date
                </label>
                <input
                  id="bookingDate"
                  name="bookingDate"
                  type="date"
                  className="form-input"
                  value={form.bookingDate}
                  onChange={onChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="bookingType">
                  Booking Type
                </label>
                <select
                  id="bookingType"
                  name="bookingType"
                  className="form-select"
                  value={form.bookingType}
                  onChange={onChange}
                >
                  <option value="FULL_DAY">Full Day</option>
                  <option value="HALF_DAY">Half Day</option>
                  <option value="CUSTOM">Custom</option>
                </select>
              </div>

              {showSlot && (
                <div className="form-group">
                  <label className="form-label" htmlFor="bookingSlot">
                    Booking Slot
                  </label>
                  <select
                    id="bookingSlot"
                    name="bookingSlot"
                    className="form-select"
                    value={form.bookingSlot}
                    onChange={onChange}
                  >
                    <option value="FIRST_HALF">First Half</option>
                    <option value="SECOND_HALF">Second Half</option>
                  </select>
                </div>
              )}

              {showTime && (
                <div className="form-inline">
                  <div className="form-group">
                    <label className="form-label" htmlFor="fromTime">
                      From
                    </label>
                    <input
                      id="fromTime"
                      name="fromTime"
                      type="time"
                      className="form-input"
                      value={form.fromTime}
                      onChange={onChange}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="toTime">
                      To
                    </label>
                    <input
                      id="toTime"
                      name="toTime"
                      type="time"
                      className="form-input"
                      value={form.toTime}
                      onChange={onChange}
                    />
                  </div>
                </div>
              )}

              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? "Creating booking..." : "Create Booking"}
              </button>
            </form>
          ) : (
            <div className="booking-status">
              <div>
                {status === "success" ? <SuccessIcon /> : <ErrorIcon />}
              </div>
              <div className="booking-status-title">
                {status === "success"
                  ? "Booking created!"
                  : "Booking could not be created"}
              </div>
              <div className="booking-status-text">
                {status === "success"
                  ? "Your booking has been stored. You can create another one after a moment."
                  : "There was an issue with the booking. You can try again."}
              </div>
              <button
                type="button"
                onClick={handleShowFormNow}
                className="btn-primary"
                style={{
                  marginTop: "1rem",
                  width: "auto",
                  padding: "0.5rem 1.25rem",
                }}
              >
                Book again now
              </button>
              <div className="booking-status-link" onClick={handleShowFormNow}>
                Don&apos;t want to wait 10 seconds? Click here to refill the
                form.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default BookingPage;
