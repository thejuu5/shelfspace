import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Signup.css";

function Signup() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const nameRegex = /^[A-Za-z][A-Za-z\s'-]{0,49}$/;
    if (!nameRegex.test(firstName.trim())) {
      setError(
        "Please enter a valid first name (letters, spaces, hyphens and apostrophes only, up to 50 characters)."
      );
      return;
    }
    if (!nameRegex.test(lastName.trim())) {
      setError(
        "Please enter a valid last name (letters, spaces, hyphens and apostrophes only, up to 50 characters)."
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address, like name@example.com.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          password,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Signup failed");
        return;
      }
      setSuccess(true);
    } catch {
      setError("Something went wrong. Try again.");
    }
  }

  function goToLogin() {
    navigate("/login", { state: { signedUp: true } });
  }

  return (
    <main className="signup-page">
      {success && (
        <div className="signup-modal-overlay">
          <div
            className="signup-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="signup-modal-title"
          >
            <div className="signup-modal-icon" aria-hidden="true">
              ✓
            </div>
            <h2 id="signup-modal-title">Signup successful!</h2>
            <p>
              Thank you for joining ShelfSpace, {firstName.trim()}! Your account
              has been created successfully.
            </p>
            <p>
              Please go ahead and log in using the email and password you just
              signed up with. Click the button below when you are ready.
            </p>
            <button type="button" onClick={goToLogin} autoFocus>
              Continue to login
            </button>
          </div>
        </div>
      )}
      <form className="signup-form" onSubmit={handleSubmit}>
        <h1>Sign up</h1>
        {error && <p className="signup-error">{error}</p>}
        <input
          type="text"
          placeholder="First name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          maxLength={50}
          required
        />
        <input
          type="text"
          placeholder="Last name"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          maxLength={50}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <div className="password-field">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password (at least 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? "🙈" : "👁"}
          </button>
        </div>
        <button type="submit">Sign up</button>
        <p className="signup-switch">
          Already have an account? <a href="/login">Log in</a>
        </p>
      </form>
    </main>
  );
}

export default Signup;
