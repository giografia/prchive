import { useState } from "react";
import FormField from "../components/FormField";
import { useAuth } from "../context/auth";
import "./Account.css";

const MIN_PASSWORD = 8;
const isEmail = (text) => /^\S+@\S+\.\S+$/.test(text);

function LoginForm() {
  const { logIn, signUp } = useAuth();
  const [isNew, setIsNew] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [checkEmail, setCheckEmail] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tried, setTried] = useState(false);

  const emailOk = isEmail(email);
  const passwordOk = password.length >= (isNew ? MIN_PASSWORD : 1);
  //supabase never says which of the two was wrong, so both turn red
  const refused = error === "Invalid login credentials";

  // When logging in only Supabase knows if the password is right,
  // so a filled-in password stays neutral instead of turning green
  const passwordState = !isNew && passwordOk ? null : passwordOk;

  async function handleSubmit(e) {
    e.preventDefault();
    setTried(true);
    if (!emailOk || !passwordOk) return;
    setBusy(true);
    setError(null);
    try {
      const data = await (isNew ? signUp : logIn)(email, password);
      if (data.confirmEmail) {
        setCheckEmail(true);
        setIsNew(false);
        setTried(false);
      }
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  return (
    <form className="account__form" onSubmit={handleSubmit} noValidate>
      {checkEmail && (
        <p role="status">
          We sent a link to {email}. Open it to confirm your account, then log
          in here.
        </p>
      )}
      <FormField
        key={isNew ? "email-new" : "email"}
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setError(null);
        }}
        valid={emailOk && !refused}
        strict={tried || refused}
        hint={emailOk ? null : "Enter an email like name@example.com."}
      />
      <FormField
        key={isNew ? "password-new" : "password"}
        label="Password"
        type="password"
        autoComplete={isNew ? "new-password" : "current-password"}
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          setError(null);
        }}
        valid={refused ? false : passwordState}
        strict={tried || refused}
        hint={
          passwordOk
            ? null
            : isNew
              ? `Use at least ${MIN_PASSWORD} characters.`
              : "Enter your password."
        }
      />
      {error && (
        <p className="account__error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn" disabled={busy}>
        {isNew ? "Create account" : "Log in"}
      </button>
      <button
        type="button"
        className="btn btn--quiet"
        onClick={() => {
          setIsNew(!isNew);
          setError(null);
          setTried(false);
        }}
      >
        {isNew ? "I already have an account" : "Create a new account"}
      </button>
    </form>
  );
}

function LoggedIn() {
  const { user, logOut } = useAuth();
  const [error, setError] = useState(null);

  return (
    <div className="account__form">
      <p>
        Logged in as <strong>{user.email}</strong>
      </p>
      {error && (
        <p className="account__error" role="alert">
          {error}
        </p>
      )}
      <button
        type="button"
        className="btn btn--quiet"
        onClick={() => logOut().catch((err) => setError(err.message))}
      >
        Log out
      </button>
    </div>
  );
}

export default function Account() {
  const { user, problem } = useAuth();

  let content = <LoginForm />;
  if (user) content = <LoggedIn />;
  else if (problem) content = <p className="empty-note">{problem}</p>;
  else if (user === undefined) content = null;

  return (
    <section className="account">
      <div className="account__card">
        <header className="page-head">
          <h1 className="page-title">Account</h1>
        </header>
        {content}
      </div>
    </section>
  );
}
