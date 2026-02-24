import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { cn } from '../lib/utils';
import Swal from 'sweetalert2';
import { MODELS, setSelectedModel, getSelectedModel } from '../services/gemini';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { apiKey, setApiKey } = useApp();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  React.useEffect(() => {
    if (!apiKey) {
      handleApiKeySave();
    }
  }, []);

  const handleApiKeySave = () => {

    Swal.fire({
      title: 'Cài đặt API Key',
      html: `
        <input type="password" id="swal-input1" class="swal2-input" placeholder="Nhập Gemini API Key" value="${apiKey || ''}">
        <select id="swal-input2" class="swal2-input">
          ${MODELS.map(m => `<option value="${m.id}" ${getSelectedModel() === m.id ? 'selected' : ''}>${m.name}</option>`).join('')}
        </select>
        <div class="mt-4 text-sm text-gray-600 text-left">
          <p>Truy cập <a href="https://aistudio.google.com/api-keys" target="_blank" class="text-blue-600 font-bold hover:underline">Google AI Studio</a> để lấy API key.</p>
        </div>

      `,
      focusConfirm: false,
      preConfirm: () => {
        const key = (document.getElementById('swal-input1') as HTMLInputElement).value;
        const model = (document.getElementById('swal-input2') as HTMLSelectElement).value;
        return { key, model };
      }
    }).then((result) => {
      if (result.isConfirmed) {
        setApiKey(result.value?.key || '');
        setSelectedModel(result.value?.model || MODELS[0].id);
        Swal.fire('Đã lưu!', 'Cài đặt của bạn đã được cập nhật.', 'success');
      }
    });
  };

  const navItems = [
    { path: '/', label: 'Trang chủ', icon: 'fa-home' },
    { path: '/courses', label: 'Khóa học', icon: 'fa-book-open' },
    { path: '/creative-space', label: 'Không gian Sáng tạo', icon: 'fa-wand-magic-sparkles' },
    { path: '/copyright-check', label: 'Kiểm tra Bản quyền', icon: 'fa-shield-halved' },
    { path: '/ethics', label: 'Đạo đức số', icon: 'fa-scale-balanced' },
    { path: '/community', label: 'Cộng đồng', icon: 'fa-users' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex text-slate-900">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-slate-100">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-orange-500 bg-clip-text text-transparent">
              CLB Sáng Tạo
            </h1>
            <p className="text-xs text-slate-500 mt-1">Vươn tới tương lai số</p>
          </div>

          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                  location.pathname === item.path
                    ? "bg-blue-50 text-blue-600 font-semibold shadow-sm"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <i className={`fa-solid ${item.icon} w-5 text-center`}></i>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-100">
            <button
              onClick={handleApiKeySave}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors"
            >
              <i className="fa-solid fa-gear w-5 text-center"></i>
              Cài đặt API
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-white border-b border-slate-100 sticky top-0 z-30">
          <div className="px-4 sm:px-6 py-3 flex items-center justify-between">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-500 hover:bg-slate-50 rounded-lg"
            >
              <i className="fa-solid fa-bars text-xl"></i>
            </button>

            <div className="flex items-center gap-4 ml-auto">
              <button
                onClick={handleApiKeySave}
                className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-xl transition-colors"
              >
                <i className="fa-solid fa-gear"></i>
                <span className="hidden md:inline">Cài đặt API</span>
                {!apiKey && <span className="text-red-500 font-bold animate-pulse text-xs">Lấy API key để sử dụng app</span>}
              </button>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-md">
                HS
              </div>
            </div>

          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
