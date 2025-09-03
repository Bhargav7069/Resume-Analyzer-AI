import { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import { useNavigate, Link } from 'react-router-dom';
import 'react-toastify/dist/ReactToastify.css';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { loadUser } from '../redux/actions/user';
import styles from "../Style/Login.module.css";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.user);

  const [formData, setFormData] = useState({ email: '', password: '' });

  useEffect(() => {
    if (isAuthenticated) navigate('/'); 
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const toastId = toast.loading("Signing in...");

    try {
      const { data } = await axios.post(
        'http://localhost:8000/api/v1/user/auth/login',
        formData,
        { withCredentials: true }
      );

      // Store tokens and user info
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.user));

      dispatch(loadUser());

      toast.update(toastId, {
        render: "✅ Login successful!",
        type: "success",
        isLoading: false,
        autoClose: 2000,
      });

      setTimeout(() => navigate('/'), 1500);

    } catch (error) {
      console.error(error);
      toast.update(toastId, {
        render: "❌ Invalid credentials.",
        type: "error",
        isLoading: false,
        autoClose: 3000,
      });
    }
  };

  return (
    <>
      <ToastContainer position="top-center" />
      <div className={styles.loginPage}>
        <div className={styles.loginContainer}>
          <header className={styles.header}>
            <h1 className={styles.title} onClick={() => navigate('/')}>
              Resume Analyzer AI
            </h1>
            <h2 className={styles.subtitle}>Welcome Back!</h2>
            <p className={styles.description}>
              Sign in to continue to your dashboard.
            </p>
          </header>

          <div className={styles.formWrapper}>
            <form onSubmit={handleSubmit} className={styles.loginForm}>
              <div className={styles.inputGroup}>
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>

              <button type="submit" className={styles.submitButton}>
                Sign In
              </button>
            </form>

            <p className={styles.footerText}>
              Don’t have an account?{' '}
              <Link to="/register" className={styles.signupLink}>
                Create one now
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
