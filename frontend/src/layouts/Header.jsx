// Header.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import styles from "../Style/Header.module.css";

const Header = () => {
  const navigate = useNavigate();

  const goToUpload = () => navigate('/upload');
  const goToHome = () => navigate('/');

  return (
    <header className={styles.header}>
      {/* Logo */}
      <div className={styles.logoContainer}>
        <h1 
          className={styles.logo} 
          onClick={goToHome} 
          tabIndex={0} 
          onKeyDown={(e) => e.key === 'Enter' && goToHome()}
        >
          Resume Analyzer AI
        </h1>
      </div>

      {/* Controls */}
      <div className={styles.controls}>
        <button 
          onClick={goToUpload} 
          className={styles.generateButton} 
          aria-label="Generate new resume analysis"
        >
          Generate new Resume
        </button>

            {/* <div className={styles.profile}>
            <img
                src="https://avatar.iran.liara.run/public"
                alt="User Profile"
                className={styles.profileImage}
                loading="lazy"
            />
            </div> */}
      </div>
    </header>
  );
};

export default Header;
