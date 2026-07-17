import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar card">
        <div className="brand">
          <h1>EduMind</h1>
          <p>Study smarter with AI</p>
        </div>
        <nav className="nav-menu">
          <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Dashboard</NavLink>
          <NavLink to="/notes" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Notes</NavLink>
          <NavLink to="/notes/create" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Create Note</NavLink>
          <NavLink to="/flashcards" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Flashcards</NavLink>
          <NavLink to="/planner" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Study Planner</NavLink>
          <NavLink to="/progress" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Progress</NavLink>
        </nav>
        <div className="sidebar-footer">
          <p>Logged in as</p>
          <strong>{user?.name || 'Student'}</strong>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Logout</button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
