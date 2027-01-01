import { useEffect, useState } from "react";
import { api } from "../api";
import { AuthContext } from "./auth";

export default function AuthProvider({ children }) {
  //undefined: still checking, null: logged out, object: logged in
  const [user, setUser] = useState(undefined);
  const [problem, setProblem] = useState(null);

  useEffect(() => {
    api("/me")
      .then((data) => setUser(data.user))
      .catch((error) => setProblem(error.message));
  }, []);

  async function send(path, body) {
    const data = await api(path, { method: "POST", body });
    setUser(data.user);
    setProblem(null);
    return data;
  }

  const value = {
    user,
    problem,
    signUp: (email, password) => send("/signup", { email, password }),
    logIn: (email, password) => send("/login", { email, password }),
    logOut: () => send("/logout"),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
