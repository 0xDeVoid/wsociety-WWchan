import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ImagePlus, Link2, Send } from "lucide-react";
import { api, getToken } from "../lib/api";
import AuthPage from "./AuthPage";

export default function CreateThread({ categoryId, close, signedIn, logout }) {
  const [cats, setCats] = useState([]),
    [selected, select] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [auth, setAuth] = useState(false),
    [attachment, attach] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    api("/categories")
      .then((list) => {
        if (!list?.length) throw new Error("Нет доступных категорий");
        setCats(list);
        select(list.some((c) => c.id === categoryId) ? categoryId : list[0].id);
      })
      .catch((e) => setError(e.message));
  }, [categoryId]);
  async function submit(e) {
    e.preventDefault();
    if (!getToken()) {
      setAuth(true);
      return;
    }
    const fields = new FormData(e.currentTarget);
    const title = fields.get("title").trim(),
      content = fields.get("content").trim();
    if (!title || !content) return setError("Заполни заголовок и текст треда.");
    setBusy(true);
    setError("");
    try {
      let image_url = fields.get("url")?.trim();
      const file = fields.get("image");
      if (file?.size) {
        if (file.size > 10 * 1024 * 1024)
          throw new Error("Размер файла не должен превышать 10 МБ.");
        const body = new FormData();
        body.append("image", file);
        image_url = (await api("/upload", { method: "POST", body })).url;
      }
      const result = await api("/posts", {
        method: "POST",
        body: JSON.stringify({
          title,
          content,
          category_id: Number(selected),
          image_url: image_url || undefined,
        }),
      });
      close();
      navigate("/thread/" + result.id);
    } catch (e) {
      if (e.status === 401) {
        logout();
        setAuth(true);
      } else setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {auth && (
        <AuthPage
          back={() => setAuth(false)}
          done={() => {
            signedIn();
            setAuth(false);
          }}
        />
      )}
      <form className="composer" hidden={auth} onSubmit={submit}>
        <h2 id={auth ? undefined : "dialog-title"}>Новый тред</h2>
        <label>
          Категория
          <select
            required
            value={selected}
            onChange={(e) => select(e.target.value)}
          >
            {cats.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Заголовок
          <input
            required
            name="title"
            maxLength="255"
            placeholder="О чём хочешь поговорить?"
          />
        </label>
        <label>
          Текст
          <textarea
            name="content"
            required
            rows="5"
            placeholder="Начни обсуждение…"
          />
        </label>
        <div className="attachments">
          {["Фото", "Ссылка на фото"].map((type, i) => (
            <button
              type="button"
              className="secondary"
              key={type}
              aria-pressed={attachment === type}
              onClick={() => attach(attachment === type ? "" : type)}
            >
              {i ? <Link2 size={16} /> : <ImagePlus size={16} />}
              {type}
            </button>
          ))}
        </div>
        {attachment === "Фото" && (
          <label>
            Изображение до 10 МБ
            <input
              name="image"
              type="file"
              accept="image/png,image/jpeg,image/gif,image/webp"
            />
          </label>
        )}
        {attachment === "Ссылка на фото" && (
          <input
            name="url"
            type="url"
            aria-label="Ссылка на фото"
            pattern="https?://.+"
            placeholder="https://…"
          />
        )}
        {error && <div role="alert">{error}</div>}
        <button
          className="confirm"
          disabled={busy || !selected}
          formNoValidate={!getToken()}
        >
          <Send size={16} />
          {busy
            ? "Публикация…"
            : getToken()
              ? "Опубликовать"
              : "Войти для публикации"}
        </button>
      </form>
    </>
  );
}
