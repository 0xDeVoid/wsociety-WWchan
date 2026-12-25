import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Camera,
  LogOut,
  ArrowUp,
  ArrowDown,
  ArrowUpRight,
  Trash2,
} from "lucide-react";
import { api } from "../lib/api";
import { useActions } from "./Layout";
import "./profile.css";

export function Avatar({ url, name }) {
  return url ? (
    <img className="portrait" src={url} alt="" />
  ) : (
    <span className="portrait" aria-hidden="true">
      {Array.from(name || "?")[0].toUpperCase()}
    </span>
  );
}
export function Author({ item }) {
  const { me } = useActions();
  return (
    <span className="byline">
      <Avatar
        name={item.author_name}
        url={item.user_id === me?.id ? me.avatar_url : item.avatar_url}
      />
      {item.author_name}
    </span>
  );
}
export function Vote({ item, comment = false }) {
  const { me, user, open, refresh } = useActions();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [change, setChange] = useState(null);
  const active =
    me?.reactions.find((r) =>
      comment ? r.comment === item.id : !r.comment && r.id === item.id,
    )?.value || 0;
  async function vote(value) {
    if (!user) return open({ type: "login" });
    setBusy(true);
    setError("");
    const next = active === value ? 0 : value;
    try {
      await api(
        "/" + (comment ? "comments" : "posts") + "/" + item.id + "/reactions",
        { method: "POST", body: JSON.stringify({ value: next }) },
      );
      setChange({
        item,
        score:
          (change?.item === item ? change.score : item.score) + next - active,
      });
      await refresh();
    } catch {
      setError("Не удалось обновить оценку.");
    } finally {
      setBusy(false);
    }
  }
  const action = (n, icon) => (
    <button
      disabled={busy || (!!user && !me)}
      aria-label={n === 1 ? "За" : "Против"}
      aria-pressed={active === n}
      onClick={() => vote(n)}
    >
      {icon}
    </button>
  );
  return (
    <div className="voting">
      {action(1, <ArrowUp size={16} />)}
      <b>{change?.item === item ? change.score : item.score}</b>
      {action(-1, <ArrowDown size={16} />)}
      {error && <small role="alert">{error}</small>}
    </div>
  );
}
async function upload(file) {
  if (file.size > 10 * 1024 * 1024) throw Error("Выбери изображение до 10 МБ.");
  const img = await createImageBitmap(file).catch(() => {
    throw Error("Не удалось открыть изображение.");
  });
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 320;
  const side = Math.min(img.width, img.height);
  canvas
    .getContext("2d")
    .drawImage(
      img,
      (img.width - side) / 2,
      (img.height - side) / 2,
      side,
      side,
      0,
      0,
      320,
      320,
    );
  img.close();
  const jpg = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.9),
  );
  const body = new FormData();
  body.append("image", jpg, "avatar.jpg");
  return (await api("/upload", { method: "POST", body })).url;
}
const tabs = { posts: "Треды", comments: "Комментарии", reactions: "Реакции" };
const empty = {
  posts: "У тебя пока нет тредов",
  comments: "Ты пока не оставлял комментариев",
  reactions: "Здесь появятся твои оценки тредов и комментариев",
};
export default function Profile({ logout }) {
  const { me, open, refresh, problem } = useActions();
  const [tab, setTab] = useState("posts"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [limit, setLimit] = useState(12);
  const picker = useRef(null);
  async function save(file) {
    setBusy(true);
    setError("");
    try {
      const url = file ? await upload(file) : "";
      await api("/me/avatar", { method: "PUT", body: JSON.stringify({ url }) });
      await refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  const score =
    me && [...me.posts, ...me.comments].reduce((s, x) => s + x.score, 0);
  return (
    <section className="member">
      <h2 id="dialog-title">Мой профиль</h2>
      {problem && (
        <div role="alert">
          {problem}{" "}
          <button className="secondary" onClick={refresh}>
            Повторить
          </button>
        </div>
      )}
      {!me && !problem && <p>Загружаем профиль…</p>}
      {me && (
        <>
          <div className="member-info">
            <input
              hidden
              ref={picker}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={(e) => {
                const f = e.target.files[0];
                e.target.value = "";
                if (f) save(f);
              }}
            />
            <button
              className="edit-photo"
              disabled={busy}
              aria-label="Изменить аватар"
              onClick={() => picker.current.click()}
            >
              <Avatar name={me.username} url={me.avatar_url} />
              <Camera size={17} />
            </button>
            <div>
              <strong>{me.username}</strong>
              <small>
                На WWchan с{" "}
                {new Date(me.created_at).toLocaleDateString("ru-RU")}
              </small>
              <div className="photo-actions">
                <button disabled={busy} onClick={() => picker.current.click()}>
                  {busy
                    ? "Сохранение…"
                    : me.avatar_url
                      ? "Сменить фото"
                      : "Добавить фото"}
                </button>
                {me.avatar_url && (
                  <button
                    disabled={busy}
                    aria-label="Удалить фото"
                    onClick={() => save(null)}
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
            <div className="rating">
              <strong>
                {score > 0 ? "+" : ""}
                {score}
              </strong>
              <small>Рейтинг</small>
            </div>
          </div>
          {error && <div role="alert">{error}</div>}
          <div className="history-tabs">
            {Object.keys(tabs).map((t) => (
              <button
                key={t}
                aria-pressed={tab === t}
                onClick={() => {
                  setTab(t);
                  setLimit(12);
                }}
              >
                {tabs[t]} <span>{me[t].length}</span>
              </button>
            ))}
          </div>
          <div className="history" key={tab}>
            {!me[tab].length && <p>{empty[tab]}</p>}
            {me[tab].slice(0, limit).map((x) => (
              <Link
                className="history-item"
                key={x.id + "-" + x.comment}
                onClick={() => open(null)}
                to={
                  "/thread/" +
                  x.id +
                  (x.comment ? "#comment-" + x.comment : "#post-" + x.id)
                }
              >
                <small>
                  {x.value
                    ? (x.value === 1 ? "↑ За" : "↓ Против") +
                      " · " +
                      (x.comment ? "Комментарий" : "Тред")
                    : new Date(x.date).toLocaleDateString("ru-RU") +
                      " · Оценка " +
                      (x.score > 0 ? "+" : "") +
                      x.score}
                </small>
                <b>
                  {x.title}
                  <ArrowUpRight size={15} />
                </b>
                <span>{x.text}</span>
              </Link>
            ))}
            {limit < me[tab].length && (
              <button
                className="secondary"
                onClick={() => setLimit(limit + 12)}
              >
                Показать ещё
              </button>
            )}
          </div>
        </>
      )}
      <button className="exit-profile" onClick={logout}>
        <LogOut size={15} />
        Выйти из аккаунта
      </button>
    </section>
  );
}
