
import React, { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../layouts/Header';
import styles from '../Style/Dashboard.module.css';
import { toast, Toaster } from 'react-hot-toast';
import { FiTrash2 } from 'react-icons/fi';

const Dashboard = () => {
  const { user, isAuthenticated, loading } = useSelector((state) => state.user);
  const navigate = useNavigate();

  const [selectedResume, setSelectedResume] = useState(null);
  const [resumes, setResumes] = useState([]);
  const cloudName = "dsmdga4ib";

  // Redirect if user is not authenticated
  useEffect(() => {
    if (!loading && !isAuthenticated) navigate("/login");
  }, [isAuthenticated, loading, navigate]);

  // Set resumes when user data changes
  useEffect(() => {
    if (user?.resumes) setResumes(user.resumes);
  }, [user]);

  // Handlers
  const handleCardClick = useCallback((resume) => setSelectedResume(resume), []);
  const closeSidebar = useCallback(() => setSelectedResume(null), []);

  const getPreviewUrl = useCallback(
    (publicId) => `https://res.cloudinary.com/${cloudName}/image/upload/w_800,q_auto,f_auto/${publicId}.jpg`,
    [cloudName]
  );

  const formatTextForDisplay = useCallback((text) => {
    if (!text) return <p>No content available.</p>;
    return (
      <ul>
        {text
          .replace(/\*\*/g, '')
          .replace(/\*/g, '')
          .split('\n')
          .map(line => line.trim())
          .filter(Boolean)
          .map((line, idx) => <li key={idx}>{line}</li>)}
      </ul>
    );
  }, []);

  // Delete resume handler

  const handleDeleteResume = useCallback(async (resumeId) => {
    // Custom confirmation using toast
    const confirmDelete = await new Promise((resolve) => {
      const id = toast(
        <div>
          <p>Are you sure you want to delete this resume?</p>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
            <button
              onClick={() => { toast.dismiss(id); resolve(true); }}
              style={{ padding: '5px 10px', background: 'red', color: '#fff', border: 'none', borderRadius: 4 }}
            >
              Yes
            </button>
            <button
              onClick={() => { toast.dismiss(id); resolve(false); }}
              style={{ padding: '5px 10px', background: 'gray', color: '#fff', border: 'none', borderRadius: 4 }}
            >
              No
            </button>
          </div>
        </div>,
        { autoClose: false, closeOnClick: false, closeButton: false }
      );
    });


    if (!confirmDelete) return;

    try {
      const { data } = await axios.delete(
        `http://localhost:8000/api/v1/user/resumes/${resumeId}`,
        { withCredentials: true }
      );

      if (data.success) {
        toast.success("Resume deleted successfully!");
        setResumes(data.resumes);
        if (selectedResume?._id === resumeId) setSelectedResume(null);
      } else {
        toast.error(data.message || "Failed to delete resume.");
      }
    } catch (error) {
      console.error("Delete Resume Error:", error);
      toast.error("An error occurred while deleting the resume.");
    }
  }, [selectedResume]);


  if (loading || !user) return <div className={styles.loadingScreen}>Loading Dashboard...</div>;

  const candidateName = user?.name || "Candidate";

  return (
    <div className={styles.dashboardContainer}>
      <Toaster position="top-center" />
      <div className={styles.mainContent}>
        <Header user={user} />

        <main className={styles.content}>
          <div className={styles.welcomeHeader}>
            <h1>Welcome back, <span className={styles.userName}>{candidateName}</span>!</h1>
            <p>Here are your previously analyzed resumes.</p>
          </div>

          <div className={styles.resumeGrid}>
            {resumes?.length ? (
              resumes.map((resume, index) => (
                <div
                  key={index}
                  className={styles.resumeCard}
                  onClick={() => handleCardClick(resume)}
                >
                  <div className={styles.imageContainer}>
                    <img
                      src={getPreviewUrl(resume.fileid)}
                      alt={`Preview of Resume ${index + 1}`}
                      className={styles.resumeImage}
                    />
                    <div className={styles.viewOverlay}>View Details</div>
                  </div>
                  <div className={styles.cardFooter}>
                    <p>{`Analysis #${index + 1}`}</p>
                    {/* Delete Icon */}
                    <FiTrash2
                      className={styles.deleteIcon}
                      onClick={(e) => {
                        e.stopPropagation(); // Prevent opening sidebar
                        handleDeleteResume(resume._id);
                      }}
                      title="Delete Resume"
                    />
                  </div>

                </div>
              ))
            ) : (
              <div className={styles.noResumes}>
                <h2>Your Dashboard is Empty</h2>
                <p>It looks like you haven’t analyzed any resumes yet. Get started now!</p>
                <button
                  onClick={() => navigate('/upload')}
                  className={styles.createButton}
                >
                  Analyze First Resume
                </button>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Sidebar Drawer */}
      <div className={`${styles.sidebar} ${selectedResume ? styles.sidebarOpen : ''}`}>
        {selectedResume && (
          <>
            <div className={styles.sidebarHeader}>
              <h3>Analysis Details</h3>
              <button onClick={closeSidebar} className={styles.closeButton}>&times;</button>
            </div>
            <div className={styles.sidebarContent}>
              <div className={styles.contentBlock}>
                {/* <h4 className={styles.blockTitle}>
                  {candidateName}'s Resume
                </h4> */}
                <img
                  src={getPreviewUrl(selectedResume.fileid)}
                  alt="Selected Resume Preview"
                  className={styles.sidebarResumeImage}
                />
                <a
                  href={`https://res.cloudinary.com/${cloudName}/image/upload/fl_attachment/${selectedResume.fileid}.pdf`}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.downloadButton}
                >
                  Download PDF
                </a>
              </div>

              {['summary', 'jobDescription', 'skills', 'experience', 'education', 'projects'].map(section =>
                selectedResume[section] && (
                  <div key={section} className={styles.contentBlock}>
                    <h4 className={styles.blockTitle}>
                      {section === 'jobDescription' ? 'Job Description' :
                        section === 'skills' ? 'Skills Analysis' :
                          section === 'experience' ? 'Experience Breakdown' :
                            section === 'education' ? 'Education Review' :
                              section === 'projects' ? 'Projects Highlight' : 'AI Summary'}
                    </h4>
                    <div className={styles.blockText}>{formatTextForDisplay(selectedResume[section])}</div>
                  </div>
                )
              )}
            </div>
          </>
        )}
      </div>

      {/* Overlay */}
      {selectedResume && <div className={styles.overlay} onClick={closeSidebar}></div>}
    </div>
  );
};

export default Dashboard;
