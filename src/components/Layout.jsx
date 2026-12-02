import { useState, useCallback, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';

export default function Layout() {
  const { isDark } = useTheme();
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth < 768) {
        setSidebarExpanded(false);
      }
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const toggleSidebar = useCallback(() => {
    if (isMobile) {
      setSidebarOpen((prev) => !prev);
    } else {
      setSidebarExpanded((prev) => !prev);
    }
  }, [isMobile]);

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  const sidebarWidth = isMobile ? 0 : (sidebarExpanded ? 240 : 76);

  const styles = {
    wrapper: {
      minHeight: '100vh',
      background: isDark ? '#0f0f13' : '#f8f9fc',
      color: isDark ? '#e2e8f0' : '#1e293b',
      fontFamily: 'Inter, sans-serif',
      transition: 'background 0.2s, color 0.2s',
    },
    body: {
      display: 'flex',
      paddingTop: 64,
      minHeight: '100vh',
    },
    main: {
      flex: 1,
      marginLeft: `${sidebarWidth}px`,
      transition: 'margin-left 0.25s ease',
      display: 'flex',
      flexDirection: 'column',
      minWidth: 0,
    },
    content: {
      flex: 1,
      padding: '32px 24px',
      maxWidth: 1200,
      width: '100%',
      margin: '0 auto',
      boxSizing: 'border-box',
    },
  };

  return (
    <div style={styles.wrapper}>
      <Header onMenuToggle={toggleSidebar} />
      <div style={styles.body}>
        <Sidebar
          expanded={sidebarExpanded}
          onToggle={toggleSidebar}
          open={sidebarOpen}
          onClose={closeSidebar}
        />
        <main style={styles.main}>
          <div style={styles.content}>
            <Outlet />
          </div>
          <Footer />
        </main>
      </div>

      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: 'Inter', sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
        ::-webkit-scrollbar {
          width: 6px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: ${isDark ? '#2d2d3d' : '#d1d5db'};
          border-radius: 3px;
        }
        @media (max-width: 768px) {
          .menu-btn { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
