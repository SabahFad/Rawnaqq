import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminTopbar from './AdminTopbar';

const SIDEBAR_WIDTH = 240;

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', direction: 'rtl' }}>
      {/* ─── Sidebar: ديسكتوب ثابت / موبايل قابل للفتح ─── */}
      <aside
        style={{
          width: `${SIDEBAR_WIDTH}px`,
          flexShrink: 0,
          background: 'var(--bg-card)',
          borderLeft: '1px solid var(--border-light)',
          position: 'sticky',
          top: 0,
          height: '100vh',
        }}
        className="admin-sidebar-desktop"
      >
        <AdminSidebar />
      </aside>

      {/* ─── Sidebar موبايل (Overlay) ─── */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1500,
            background: 'rgba(36,20,32,0.5)',
          }}
          className="admin-sidebar-overlay"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            style={{
              width: `${SIDEBAR_WIDTH}px`,
              height: '100vh',
              background: 'var(--bg-card)',
            }}
          >
            <AdminSidebar onNavigate={() => setSidebarOpen(false)} />
          </aside>
        </div>
      )}

      {/* ─── المحتوى الرئيسي ─── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <AdminTopbar onMenuClick={() => setSidebarOpen(true)} />
        <main style={{ flex: 1, padding: '24px', background: 'var(--bg-main)' }}>
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .admin-sidebar-desktop { display: none; }
          .admin-menu-btn { display: flex !important; align-items: center; justify-content: center; }
        }
        @media (min-width: 901px) {
          .admin-sidebar-overlay { display: none; }
        }
      `}</style>
    </div>
  );
};

export default AdminLayout;