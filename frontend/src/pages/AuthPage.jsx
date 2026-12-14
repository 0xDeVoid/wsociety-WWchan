import { useState } from "react";
import { useSearchParams, useLocation, useNavigate } from "react-router-dom";
import { api } from "../lib/api";

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [mode, setMode] = useState(location.pathname === "/login" ? "login" : "register");
  const register = mode === "register";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const cleanUsername = username.trim();
      const data = await api(register ? "/register" : "/login", {
        method: "POST",
        body: JSON.stringify({ username: cleanUsername, password }),
      });
      localStorage.setItem("wwchan_token", data.token);
      localStorage.setItem("wwchan_username", cleanUsername);
      window.dispatchEvent(new Event("wwchan-auth"));
      navigate(searchParams.get("next") === "new-thread" ? "/new-thread" : "/category");
    } catch (err) {
      setError(err.message || "Не удалось выполнить запрос");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="form-page">
      <form className="gradient-form auth-form" onSubmit={submit}>
        <h1>{register ? "Создание аккаунта" : "Вход в аккаунт"}</h1>
        <div className="auth-mode-switch" role="tablist" aria-label="Действие с аккаунтом">
          <button type="button" role="tab" aria-selected={register} className={register ? "active" : ""} onClick={() => switchMode("register")}>Регистрация</button>
          <button type="button" role="tab" aria-selected={!register} className={!register ? "active" : ""} onClick={() => switchMode("login")}>Вход</button>
        </div>
        <label>Никнейм
          <input required minLength="3" maxLength="50" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} />
        </label>
        <label>Пароль
          <input required minLength={register ? 6 : undefined} type="password" autoComplete={register ? "new-password" : "current-password"} value={password} onChange={e => setPassword(e.target.value)} />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-btn form-submit" disabled={busy}>{busy ? "Подождите…" : register ? "Зарегистрироваться" : "Войти"}</button>
        <p className="form-switch">{register ? "Уже есть аккаунт?" : "Впервые на WWchan?"} <button type="button" className="auth-inline-switch" onClick={() => switchMode(register ? "login" : "register")}>{register ? "Войти" : "Создать аккаунт"}</button></p>
      </form>
    </section>
  );
}
