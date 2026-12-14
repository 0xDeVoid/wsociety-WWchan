import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Category from "./pages/Category";
import AuthPage from "./pages/AuthPage";
import CreateThread from "./pages/CreateThread";
import Thread from "./pages/Thread";
export default function App() {
  return <Layout><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/category" element={<Category />} />
    <Route path="/category/:slug" element={<Category />} />
    <Route path="/account" element={<AuthPage />} />
    <Route path="/register" element={<AuthPage />} />
    <Route path="/login" element={<AuthPage />} />
    <Route path="/new-thread" element={<CreateThread />} />
    <Route path="/thread/:id" element={<Thread />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></Layout>;
}
