import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';

export default function Sidebar() {
  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col h-screen p-4">
      {/* لوگو در بالای سایدبار */}
      <div className="flex items-center gap-3 px-2 py-4 border-b border-gray-800 mb-6">
        <img src={logo} alt="Logo" className="w-8 h-8 object-contain" />
        <span className="font-bold text-lg">Remont App</span>
      </div>

      {/* منوها و لینک‌های ناوبری */}
      <nav className="flex flex-col gap-2">
        <Link to="/" className="px-4 py-2 rounded hover:bg-gray-800 transition">داشبورد پروژه‌ها</Link>
        {/* سایر لینک‌های پنل */}
      </nav>
    </aside>
  );
}