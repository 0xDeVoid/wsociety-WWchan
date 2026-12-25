import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Mail, Send, UserRound, X, Plus } from "lucide-react";
import Logo from "./Logo";
import AuthPage from "../pages/AuthPage";
import CreateThread from "../pages/CreateThread";
import { Avatar } from "./Profile";
import { api, getToken } from "../lib/api";

const Actions = createContext(null);
export const useActions = () => useContext(Actions);

export function NewThreadButton({ categoryId }) {
  const { open } = useActions();
  return (
    <button
      className="compose"
      onClick={() => open({ type: "compose", categoryId })}
    >
      <Plus size={18} />
      Создать тред
    </button>
  );
}

function Popup({ close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      className="ww-popup"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="popup-body">
        <button className="dismiss" aria-label="Закрыть" onClick={close}>
          <X size={20} />
        </button>
        {children}
      </div>
    </dialog>
  );
}

function currentUser() {
  return getToken() ? localStorage.getItem("wwchan_username") || "Аккаунт" : "";
}
export default function Layout({ children }) {
  const [user, setUser] = useState(currentUser);
  const [profile, setProfile] = useState(null);
  const [problem, setProblem] = useState("");
  const me = profile?.username === user ? profile : null;
  const request = useRef(0);
  async function refresh() {
    const n = ++request.current,
      token = getToken();
    setProblem("");
    if (!token) {
      setProfile(null);
      return;
    }
    try {
      const data = await api("/me");
      if (n === request.current && token === getToken()) setProfile(data);
    } catch (e) {
      if (n !== request.current || token !== getToken()) return;
      if (e.status === 401) {
        logout();
        open({ type: "login" });
      } else setProblem("Не удалось загрузить профиль.");
    }
  }
  const [popup, open] = useState(null);
  useEffect(() => {
    refresh();
  }, [user, popup?.type]);
  const { pathname, search } = useLocation();
  useEffect(() => {
    const sync = () => setUser(currentUser());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    const compose =
      pathname === "/new-thread" ||
      new URLSearchParams(search).get("next") === "new-thread";
    open(
      compose
        ? { type: "compose" }
        : ["/account", "/login", "/register"].includes(pathname)
          ? { type: pathname.slice(1) }
          : null,
    );
  }, [pathname, search]);
  function logout() {
    localStorage.removeItem("wwchan_token");
    localStorage.removeItem("wwchan_username");
    setUser("");
  }
  const close = () => open(null);
  return (
    <Actions.Provider value={{ user, open, me, refresh, problem }}>
      <div className="site-shell">
        <header className="header">
          <Logo />
          <nav>
            <Link to="/">Главная</Link>
            <Link to="/category">Категории</Link>
            <a href="#contacts">Контакты</a>
            <button
              className="account-trigger"
              onClick={() => open({ type: "account" })}
            >
              {user ? (
                <Avatar name={user} url={me?.avatar_url} />
              ) : (
                <UserRound size={15} />
              )}
              <span>{user || "Аккаунт"}</span>
            </button>
          </nav>
        </header>
        <main>{children}</main>
        {popup && (
          <Popup close={close}>
            {popup.type === "compose" ? (
              <CreateThread
                categoryId={popup.categoryId}
                close={close}
                signedIn={() => setUser(currentUser())}
                logout={logout}
              />
            ) : (
              <AuthPage
                initial={popup.type}
                user={user}
                logout={() => {
                  logout();
                  close();
                }}
                done={() => {
                  setUser(currentUser());
                  close();
                }}
              />
            )}
          </Popup>
        )}
        <footer id="contacts" className="footer">
          <div>
            <h3>Контакты</h3>
            <div className="contact">
              <Mail size={17} />
              WWchan@gmail.com
            </div>
            <div className="contact">
              <Send size={17} />
              @WWchan
            </div>
          </div>
          <div className="footer-logo">
            <Logo />
          </div>
        </footer>
      </div>
    </Actions.Provider>
  );
}
