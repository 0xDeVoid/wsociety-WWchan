import { Author, Vote } from "../components/Profile";
import { NewThreadButton } from "../components/Layout";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { categories as localCategories } from "../data/categories";
import { api } from "../lib/api";
export default function Category() {
  const { slug } = useParams();
  const [posts, setPosts] = useState([]),
    [cats, setCats] = useState([]),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    api("/categories")
      .then(setCats)
      .catch(() => setCats([]));
  }, []);
  useEffect(() => {
    setLoading(true);
    api("/posts?limit=100")
      .then((data) => {
        setPosts(data || []);
        setError("");
      })
      .catch((e) => setError(e.message || "Не удалось загрузить треды"))
      .finally(() => setLoading(false));
  }, []);
  const local = localCategories.find((c) => c.slug === slug);
  const serverCat =
    cats.find((c) => c.slug === slug) ||
    cats.find((c) => local && c.name === local.title);
  const current = local || localCategories[0];
  const visible = slug
    ? posts.filter((p) =>
        serverCat
          ? p.category_id === serverCat.id
          : local &&
            p.category_id ===
              localCategories.findIndex((c) => c.slug === slug) + 1,
      )
    : posts;
  return (
    <section className="category-page">
      <div className="category-heading">
        <div>
          <h1>{slug ? current.title : "Все треды"}</h1>
          <p>{slug ? current.text : "Обсуждения из всех категорий WWchan"}</p>
        </div>
        <NewThreadButton categoryId={serverCat?.id} />
      </div>
      {error && <p className="form-error">{error}</p>}
      {loading ? (
        <p className="empty-state">Загружаем треды…</p>
      ) : visible.length === 0 ? (
        <p className="empty-state">
          Пока нет тредов в этой категории. Будь первым!
        </p>
      ) : (
        <div className="thread-list">
          {visible.map((post) => (
            <article className="thread" key={post.id}>
              <div className="thread-meta">
                <Author item={post} />
                <span>
                  {post.created_at
                    ? new Date(post.created_at).toLocaleString("ru-RU")
                    : ""}
                </span>
              </div>
              <h2>
                <Link to={`/thread/${post.id}`}>{post.title}</Link>
              </h2>
              <div className="thread-body">
                {post.image_url && (
                  <img src={post.image_url} alt="Изображение треда" />
                )}
                <div className="thread-content">
                  <p>{post.content}</p>
                  <Link to={`/thread/${post.id}`}>Открыть тред и ответы →</Link>
                </div>
              </div>
              <Vote item={post} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
