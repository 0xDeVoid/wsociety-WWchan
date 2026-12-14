import { Link } from "react-router-dom";
import { Mail, Send } from "lucide-react";
import Logo from "./Logo";
import CreateThread from "../pages/CreateThread";
import {useEffect,useState} from "react";
export default function Layout({ children }) {
 const [loggedIn,setLoggedIn]=useState(Boolean(localStorage.getItem("wwchan_token")));
 const [threadModalOpen,setThreadModalOpen]=useState(false);
 useEffect(()=>{const update=()=>setLoggedIn(Boolean(localStorage.getItem("wwchan_token")));window.addEventListener("wwchan-auth",update);window.addEventListener("storage",update);return()=>{window.removeEventListener("wwchan-auth",update);window.removeEventListener("storage",update)}},[]);
 function logout(){localStorage.removeItem("wwchan_token");localStorage.removeItem("wwchan_username");setLoggedIn(false);window.dispatchEvent(new Event("wwchan-auth"));}
 return <div className="site-shell"><header className="header"><Logo/><nav><Link to="/">Главная</Link><Link to="/category">Категории</Link><button type="button" className="nav-button create-thread-nav" onClick={()=>setThreadModalOpen(true)}>Создать тред</button>{loggedIn?<><span className="nav-username">{localStorage.getItem("wwchan_username") || "Аккаунт"}</span><button className="nav-button" onClick={logout}>Выйти</button></>:<Link to="/account" className="account-nav-link">Аккаунт</Link>}<a href="#contacts">Контакты</a></nav></header><main>{children}</main>{threadModalOpen && <CreateThread modal onClose={()=>setThreadModalOpen(false)} />}<footer id="contacts" className="footer"><div><h3>Контакты</h3><div className="contact"><Mail size={17}/>WWchan@gmail.com</div><div className="contact"><Send size={17}/>@WWchan</div></div><div className="footer-logo"><Logo/></div></footer></div>;
}
