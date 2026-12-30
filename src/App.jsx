import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import RiyaaTrendsPage from './pages/RiyaaTrendsPage';
import GlowHomePage from './pages/GlowHomePage';
import EarkartPage from './pages/EarkartPage';
import OrdersPage from './pages/OrdersPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/index.html" element={<Navigate to="/" replace />} />
        <Route path="/riyaa-trends" element={<RiyaaTrendsPage />} />
        <Route path="/riyaa-trends.html" element={<Navigate to="/riyaa-trends" replace />} />
        <Route path="/glow-home" element={<GlowHomePage />} />
        <Route path="/glow-home.html" element={<Navigate to="/glow-home" replace />} />
        <Route path="/earkart" element={<EarkartPage />} />
        <Route path="/earkart.html" element={<Navigate to="/earkart" replace />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/orders.html" element={<Navigate to="/orders" replace />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin.html" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
