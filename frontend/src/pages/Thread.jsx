import { Author, Vote } from "../components/Profile";
import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { NewThreadButton, useActions } from "../components/Layout";
import { api } from "../lib/api";
export default function Thread() {
  const { user, open } = useActions();
  const { id } = useParams();
  const { hash, key } = useLocation();
  const [post, setPost] = useState(null),
    [comments, setComments] = useState([]),
    [content, setContent] = useState(""),
    [error, setError] = useState("");
  useEffect(() => {
    if (post?.id === Number(id) && hash)
      document
        .getElementById(hash.slice(1))
        ?.scrollIntoView({ block: "center" });
  }, [key, post?.id, comments.length]);
  async function load() {
    try {
      const [p, c] = await Promise.all([
        api(`/posts/${id}`),
        api(`/posts/${id}/comments`),
      ]);
      setPost(p);
      setComments(c || []);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    load();
  }, [id]);
  async function submit(e) {
    e.preventDefault();
    try {
      await api(`/posts/${id}/comments`, {
        method: "POST",
        body: JSON.stringify({ content: content.trim() }),
      });
      setContent("");
      load();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <section className="category-page">
      {error && <p className="form-error">{error}</p>}
      {post && (
        <article className="thread thread-detail" id={"post-" + post.id}>
          <div className="thread-meta">
            <Author item={post} />
            <span>{new Date(post.created_at).toLocaleString("ru-RU")}</span>
          </div>
          <h1>{post.title}</h1>
          <p className="post-text">{post.content}</p>
          {post.image_url && (
            <img
              className="post-image"
              src={post.image_url}
              alt="Изображение треда"
            />
          )}
          <Vote item={post} />
        </article>
      )}
      <div className="reply-bar">
        <h2 className="comments-title">Ответы ({comments.length})</h2>
        <NewThreadButton categoryId={post?.category_id} />
      </div>
      {comments.map((c) => (
        <article
          className={
            hash === "#comment-" + c.id ? "comment selected-comment" : "comment"
          }
          id={"comment-" + c.id}
          key={c.id}
        >
          <div className="thread-meta">
            <Author item={c} /> {new Date(c.created_at).toLocaleString("ru-RU")}
          </div>
          <p>{c.content}</p>
          {c.image_url && (
            <img className="post-image" src={c.image_url} alt="Вложение" />
          )}
          <Vote item={c} comment />
        </article>
      ))}
      {user ? (
        <form className="comment-form" onSubmit={submit}>
          <label>
            Твой ответ
            <textarea
              required
              rows="3"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </label>
          <button className="primary-btn">Отправить ответ</button>
        </form>
      ) : (
        <p className="form-note">
          Чтобы отвечать,{" "}
          <button onClick={() => open({ type: "login" })}>войдите</button> или{" "}
          <button onClick={() => open({ type: "register" })}>
            создайте аккаунт
          </button>
          .
        </p>
      )}
      <Link className="back-link" to="/category">
        ← Все категории
      </Link>
    </section>
  );
}
