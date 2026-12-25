import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Category from "./pages/Category";
import Thread from "./pages/Thread";
export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/category" element={<Category />} />
        <Route path="/category/:slug" element={<Category />} />
        <Route path="/account" element={<Category />} />
        <Route path="/register" element={<Category />} />
        <Route path="/login" element={<Category />} />
        <Route path="/new-thread" element={<Category />} />
        <Route path="/thread/:id" element={<Thread />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
