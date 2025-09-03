// Sidebar.jsx
import React from 'react';
import { FaUser, FaClipboardList, FaComments, FaSignOutAlt } from 'react-icons/fa';
import styles from "../Style/Sidebar.module.css";

const Sidebar = ({ isOpen, closeSidebar }) => {
  return (
    <aside className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ''}`}>
      {/* Logo */}
      <div className={styles.logoContainer}>
        <h1 className={styles.logo}>GenResume.io</h1>
      </div>

      {/* Navigation */}
      <nav className={styles.nav} aria-label="Main navigation">
        <a href="#" className={styles.navLink}>
          <FaUser />
          <span>Profile</span>
        </a>
        <a href="#" className={styles.navLink}>
          <FaClipboardList />
          <span>Dashboard</span>
        </a>
        <a href="#" className={styles.navLink}>
          <FaComments />
          <span>AI Interviewer</span>
        </a>
      </nav>

      {/* Logout */}
      <div className={styles.logoutContainer}>
        <button
          className={styles.logoutButton}
          onClick={closeSidebar}
          aria-label="Logout"
        >
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
