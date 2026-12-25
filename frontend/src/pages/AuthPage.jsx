import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Profile from "../components/Profile";
import { api } from "../lib/api";

export default function AuthPage({ initial, user, logout, done, back }) {
  const [register, setRegister] = useState(initial === "register");
  const [show, reveal] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Profile logout={logout} />;
  async function submit(e) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    const username = fields.get("username").trim(),
      password = fields.get("password");
    if (!username || (register && username.length < 3))
      return setError("Введи никнейм от 3 символов.");
    if (register && new TextEncoder().encode(password).length > 72)
      return setError("Пароль слишком длинный. Выбери более короткий.");
    setBusy(true);
    setError("");
    try {
      const { token } = await api(register ? "/register" : "/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      if (!token) throw new Error("Сервер не вернул данные для входа.");
      localStorage.setItem("wwchan_token", token);
      localStorage.setItem("wwchan_username", username);
      done();
    } catch (e) {
      setError(
        e.status === 401
          ? "Неверный никнейм или пароль."
          : e.status === 409
            ? "Этот никнейм уже занят."
            : e.message,
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="credentials" onSubmit={submit}>
      <h2 id="dialog-title">{back ? "Войти для публикации" : "Аккаунт"}</h2>
      {back && <small>Текст треда сохранится в этом окне.</small>}
      <div className="modes">
        {["Вход", "Регистрация"].map((name, i) => (
          <button
            key={name}
            type="button"
            disabled={busy}
            aria-pressed={register === Boolean(i)}
            onClick={() => {
              setRegister(Boolean(i));
              setError("");
              reveal(false);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <label>
        Никнейм
        <input
          name="username"
          required
          autoComplete="username"
          maxLength="50"
          placeholder={register ? "От 3 символов" : "Твой никнейм"}
        />
      </label>
      <div className="password">
        <label>
          Пароль
          <input
            key={String(register)}
            name="password"
            type={show ? "text" : "password"}
            required
            minLength={register ? 6 : 1}
            placeholder={register ? "От 6 символов" : "Твой пароль"}
            autoComplete={register ? "new-password" : "current-password"}
          />
        </label>
        <button
          type="button"
          aria-label={show ? "Скрыть пароль" : "Показать пароль"}
          onClick={() => reveal(!show)}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && <div role="alert">{error}</div>}
      <button className="confirm" disabled={busy}>
        {busy ? "Подожди…" : register ? "Создать аккаунт" : "Войти"}
      </button>
      {back && (
        <button type="button" className="secondary" onClick={back}>
          Вернуться к треду
        </button>
      )}
    </form>
  );
}
