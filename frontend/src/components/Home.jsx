import React, { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../redux/actions/user';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FiLogIn, FiLogOut, FiArrowRight } from 'react-icons/fi';
import { FaGraduationCap, FaLightbulb, FaRocket } from 'react-icons/fa'; // Changed icons for a fresh look
import styles from '../Style/Home.module.css';

const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.user);

  // Animate elements on scroll
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add(styles.isVisible);
        } else {
          entry.target.classList.remove(styles.isVisible); // Optional: remove when out of view
        }
      });
    }, { threshold: 0.3 }); // Trigger when 30% of the element is visible

    document.querySelectorAll(`.${styles.heroTitle}, .${styles.heroSubtitle}, .${styles.heroButton}, .${styles.featureCard}`).forEach(el => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleAnalyzeClick = useCallback(() => {
    navigate(isAuthenticated ? '/dashboard' : '/login');
  }, [isAuthenticated, navigate]);

  const handleLogout = useCallback(() => {
    dispatch(logout());
    toast.success('✅ Successfully logged out!');
  }, [dispatch]);

  return (
    <div className={styles.homePage}>
      <ToastContainer position="top-center" autoClose={3000} hideProgressBar />

      {/* Navbar */}
      <nav className={styles.navbar}>
        <div className={styles.navContainer}>
          <div className={styles.logo} onClick={() => navigate('/')}>
            Resume Analyzer<span className={styles.logoHighlight}>AI</span>
          </div>
          <div className={styles.navActions}>
            {isAuthenticated ? (
              <button onClick={handleLogout} className={`${styles.navButton} ${styles.logoutButton}`}>
                <FiLogOut />
                <span>Logout</span>
              </button>
            ) : (
              <button onClick={() => navigate('/login')} className={`${styles.navButton} ${styles.loginButton}`}>
                <FiLogIn />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>
            Unleash Your Career Potential with AI-Driven Resumes
          </h1>
          <p className={styles.heroSubtitle}>
            Transform your resume into a powerful career asset. Get instant AI analysis, personalized feedback, and job-winning insights.
          </p>
          <button onClick={handleAnalyzeClick} className={styles.heroButton}>
            <span>Get Started Free</span>
            <FiArrowRight className={styles.heroButtonIcon} />
          </button>
        </div>
        <div className={styles.heroImageContainer}>
          {/* Placeholder for an engaging hero image or illustration */}
          <div className={styles.heroIllustration}>
             <FaRocket size={120} color="#4f46e5" />
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section className={styles.features}>
        <div className={styles.featuresContainer}>
          <div className={styles.featuresHeader}>
            <h2>How Resume Analyzer AI Empowers Your Job Search</h2>
            <p>Leverage cutting-edge AI to craft a resume that opens doors to your dream opportunities.</p>
          </div>
          <div className={styles.featuresGrid}>
            {[
              {
                icon: <FaLightbulb size={28} />,
                title: 'Smart Feedback & Suggestions',
                desc: 'Our AI provides intelligent, line-by-line recommendations to enhance clarity and impact.'
              },
              {
                icon: <FaGraduationCap size={28} />,
                title: 'Tailored to Your Ambitions',
                desc: 'Optimize your resume for specific job descriptions and industry keywords, boosting your match score.'
              },
              {
                icon: <FaRocket size={28} />,
                title: 'Accelerate Your Application',
                desc: 'Reduce time spent on manual revisions and apply with confidence, knowing your resume shines.'
              }
            ].map((feature, idx) => (
              <div key={idx} className={styles.featureCard}>
                <div className={styles.featureIconWrapper}>{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action Section (New) */}
      <section className={styles.callToAction}>
        <div className={styles.ctaContent}>
          <h2>Ready to Land Your Dream Job?</h2>
          <p>Stop guessing and start succeeding. Let Resume Analyzer AI give you the competitive edge.</p>
          <button onClick={handleAnalyzeClick} className={styles.ctaButton}>
            <span>Analyze My Resume Now</span>
            <FiArrowRight className={styles.ctaButtonIcon} />
          </button>
        </div>
      </section>


      {/* Footer */}
      <footer className={styles.footer}>
        <p>&copy; {new Date().getFullYear()} Resume Analyzer AI. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Home;