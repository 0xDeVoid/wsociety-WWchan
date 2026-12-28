import { Author, Vote } from "../components/Profile";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { CornerDownRight, MinusSquare, PlusSquare } from "lucide-react";
import { NewThreadButton, useActions } from "../components/Layout";
import { api } from "../lib/api";

const MAX_INDENT_DEPTH = 6;

function buildCommentTree(comments) {
  const map = new Map();
  const roots = [];
  for (const c of comments) {
    map.set(c.id, { ...c, children: [] });
  }
  for (const node of map.values()) {
    if (node.parent_comment_id && map.has(node.parent_comment_id)) {
      map.get(node.parent_comment_id).children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}

function countDescendants(node) {
  let total = 0;
  for (const child of node.children) {
    total += 1 + countDescendants(child);
  }
  return total;
}

function CommentNode({
  node,
  depth,
  hash,
  user,
  open,
  replyTo,
  setReplyTo,
  replyText,
  setReplyText,
  onReplySubmit,
  submitting,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const isReplying = replyTo === node.id;
  const totalReplies = node.children.length > 0 ? countDescendants(node) : 0;

  return (
    <div className="comment-branch">
      <article
        className={
          hash === "#comment-" + node.id ? "comment selected-comment" : "comment"
        }
        id={"comment-" + node.id}
      >
        <div className="thread-meta">
          <Author item={node} />{" "}
          <span>{new Date(node.created_at).toLocaleString("ru-RU")}</span>
        </div>
        <p>{node.content}</p>
        {node.image_url && (
          <img className="post-image" src={node.image_url} alt="Вложение" />
        )}
        <div className="comment-actions">
          <Vote item={node} comment />
          <button
            type="button"
            className="reply-btn"
            onClick={() => {
              if (!user) return open({ type: "login" });
              if (isReplying) {
                setReplyTo(null);
                setReplyText("");
              } else {
                setReplyTo(node.id);
                setReplyText("");
              }
            }}
          >
            <CornerDownRight size={14} />
            {isReplying ? "Отмена" : "Ответить"}
          </button>
          {totalReplies > 0 && (
            <button
              type="button"
              className="collapse-btn"
              onClick={() => setCollapsed((v) => !v)}
            >
              {collapsed ? <PlusSquare size={14} /> : <MinusSquare size={14} />}
              {collapsed ? `Показать ответы (${totalReplies})` : "Свернуть"}
            </button>
          )}
        </div>
      </article>

      {isReplying && (
        <form
          className="comment-form reply-form"
          onSubmit={(e) => onReplySubmit(e, node.id)}
        >
          <textarea
            required
            autoFocus
            rows="2"
            placeholder={`Ответ для ${node.author_name}…`}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
          />
          <div className="reply-form-actions">
            <button className="primary-btn" disabled={submitting}>
              {submitting ? "Отправка…" : "Отправить"}
            </button>
            <button
              type="button"
              className="reply-cancel"
              onClick={() => {
                setReplyTo(null);
                setReplyText("");
              }}
            >
              Отмена
            </button>
          </div>
        </form>
      )}

      {node.children.length > 0 && !collapsed && (
        <div
          className={
            depth < MAX_INDENT_DEPTH
              ? "comment-children"
              : "comment-children comment-children-flat"
          }
        >
          {node.children.map((child) => (
            <CommentNode
              key={child.id}
              node={child}
              depth={depth + 1}
              hash={hash}
              user={user}
              open={open}
              replyTo={replyTo}
              setReplyTo={setReplyTo}
              replyText={replyText}
              setReplyText={setReplyText}
              onReplySubmit={onReplySubmit}
              submitting={submitting}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Thread() {
  const { user, open } = useActions();
  const { id } = useParams();
  const { hash, key } = useLocation();
  const [post, setPost] = useState(null),
    [comments, setComments] = useState([]),
    [content, setContent] = useState(""),
    [replyTo, setReplyTo] = useState(null),
    [replyText, setReplyText] = useState(""),
    [submitting, setSubmitting] = useState(false),
    [error, setError] = useState("");
  const tree = useMemo(() => buildCommentTree(comments), [comments]);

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
    setReplyTo(null);
    setReplyText("");
    load();
  }, [id]);
  async function submit(e) {
    e.preventDefault();
    const text = content.trim();
    if (!text) return;
    setSubmitting(true);
    try {
      await api(`/posts/${id}/comments`, {
        method: "POST",
        body: JSON.stringify({ content: text }),
      });
      setContent("");
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  }
  async function submitReply(e, parentId) {
    e.preventDefault();
    const text = replyText.trim();
    if (!text) return;
    setSubmitting(true);
    try {
      await api(`/posts/${id}/comments`, {
        method: "POST",
        body: JSON.stringify({ content: text, parent_comment_id: parentId }),
      });
      setReplyTo(null);
      setReplyText("");
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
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
      <div className="comment-tree">
        {tree.map((node) => (
          <CommentNode
            key={node.id}
            node={node}
            depth={0}
            hash={hash}
            user={user}
            open={open}
            replyTo={replyTo}
            setReplyTo={setReplyTo}
            replyText={replyText}
            setReplyText={setReplyText}
            onReplySubmit={submitReply}
            submitting={submitting}
          />
        ))}
      </div>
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
          <button className="primary-btn" disabled={submitting}>
            Отправить ответ
          </button>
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
