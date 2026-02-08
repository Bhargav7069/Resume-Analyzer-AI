// src/pages/Result.jsx
import { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import axios from 'axios';
import { Pie } from 'react-chartjs-2';
import { Toaster, toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import html2canvas from 'html2canvas';
import styles from "../Style/Result.module.css";

// Register Chart.js elements
ChartJS.register(ArcElement, Tooltip, Legend);

const LoadingSpinner = () => (
  <div className={styles.loadingContainer}>
    <div className={styles.spinner}></div>
    <p>Analyzing Your Results...</p>
  </div>
);

const Result = () => {
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const chartRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const { data } = await axios.get('http://localhost:8000/api/v1/user/auth/me', { withCredentials: true });
        if (data.success) setUserData(data.data);
        else {
          toast.error('Failed to fetch user data.');
          navigate('/dashboard');
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
        toast.error('An error occurred. Redirecting to dashboard.');
        navigate('/dashboard');
      } finally {
        setIsLoading(false);
      }
    };
    fetchUserData();
  }, [navigate]);

  const lastResume = useMemo(() => {
    return userData?.resumes?.length ? userData.resumes[userData.resumes.length - 1] : null;
  }, [userData]);

  const skillGapChartData = useMemo(() => {
    if (!lastResume?.skillGapAnalysis) return { labels: [], datasets: [] };
    const { missingSkills = [], partiallyMatchingSkills = [], strongMatchingSkills = [] } = lastResume.skillGapAnalysis;
    return {
      labels: ['Missing Skills', 'Partially Matching', 'Strongly Matching'],
      datasets: [{
        data: [missingSkills.length, partiallyMatchingSkills.length, strongMatchingSkills.length],
        backgroundColor: ['#EF4444', '#F59E0B', '#10B981'],
        borderColor: ['#ffffff'],
        borderWidth: 2,
      }],
    };
  }, [lastResume]);

  const downloadPDF = useCallback(async () => {
    if (!lastResume) return toast.error("No resume data available to generate a PDF.");
    const loadingToast = toast.loading("Generating PDF...");

    try {
      const doc = new jsPDF();
      const margin = 14;
      let currentY = margin + 10;
      const pageWidth = doc.internal.pageSize.getWidth();
      const availableWidth = pageWidth - margin * 2;

      // Title & Date
      doc.setFont('Helvetica', 'bold').setFontSize(20).text('Resume Analysis Report', margin, currentY);
      currentY += 15;
      doc.setFont('Helvetica', 'normal').setFontSize(10).text(`Generated on: ${new Date().toLocaleDateString()}`, margin, currentY);
      currentY += 15;

      // Matching Score
      doc.setFont('Helvetica', 'bold').setFontSize(14).text('Matching Score:', margin, currentY);
      doc.setFont('Helvetica', 'normal').text(String(lastResume.matchingScore || 'N/A'), margin + 45, currentY);
      currentY += 15;

      // Section-wise Analysis
      const sectionData = Object.entries(lastResume.sectionWiseAnalysis || {}).map(([key, value]) => [key, value || 'No data']);
      doc.autoTable({
        head: [['Section', 'AI Feedback']],
        body: sectionData,
        startY: currentY,
        theme: 'grid',
        headStyles: { fillColor: '#4F46E5' },
      });
      currentY = doc.lastAutoTable.finalY + 15;

      // Overall Analysis
      doc.setFont('Helvetica', 'bold').setFontSize(14).text('Overall Analysis', margin, currentY);
      currentY += 8;
      const overallText = doc.splitTextToSize(lastResume.overallAnalysis || 'No analysis available.', availableWidth);
      doc.setFont('Helvetica', 'normal').setFontSize(12).text(overallText, margin, currentY);
      currentY += overallText.length * 5 + 10;

      // Chart
      if (chartRef.current) {
        const canvas = await html2canvas(chartRef.current, { scale: 2 });
        const imgData = canvas.toDataURL('image/png');
        if (currentY > 250) { doc.addPage(); currentY = margin; }
        doc.setFont('Helvetica', 'bold').setFontSize(14).text('Skill Gap Distribution', margin, currentY);
        doc.addImage(imgData, 'PNG', margin, currentY + 5, 120, 120);
      }

      doc.save('Resume_Analysis_Report.pdf');
      toast.success("Report generated successfully!");
    } catch (err) {
      console.error("PDF generation failed:", err);
      toast.error("Failed to generate PDF.");
    } finally {
      toast.dismiss(loadingToast);
    }
  }, [lastResume]);
  console.log("SkillGapAnalysis Data:", lastResume?.skillGapAnalysis);

  if (isLoading) return <LoadingSpinner />;

  if (!lastResume) return (
    <div className={styles.errorContainer}>
      <h2>No Analysis Found</h2>
      <p>Please upload a resume first.</p>
      <button onClick={() => navigate('/upload')} className={styles.actionButton}>Upload Resume</button>
    </div>
  );

  const renderList = (title, items) => (
    <div className={styles.detailItem}>
      <h4>{title}</h4>
      <p>{items?.length ? items.join(', ') : 'None'}</p>
    </div>
  );

  return (
    <div className={styles.page}>
      <Toaster position="top-center" />
      <nav className={styles.navbar}>
        <h1 onClick={() => navigate('/')}>Resume Analyzer AI</h1>
      </nav>

      <main className={styles.mainContent}>
        <header className={styles.header}>
          <h2>Your Analysis Results</h2>
          <p>Here is the detailed breakdown of your resume against the job description.</p>
        </header>

        <div className={styles.resultsGrid}>
          {/* Left Column: Details */}
          <div className={styles.detailsCard}>
            <h3>Detailed Breakdown</h3>
            <div className={styles.scoreSection}>
              <h4>Matching Score</h4>
              <span>{lastResume.matchingScore || 'N/A'}</span>
            </div>
            <div className={styles.detailItem}>
              <h4>Overall Analysis</h4>
              <p>{lastResume.overallAnalysis || 'No overall analysis available.'}</p>
            </div>
            {renderList("Strongly Matching Skills", lastResume.skillGapAnalysis?.strongMatchingSkills)}
            {renderList("Partially Matching Skills", lastResume.skillGapAnalysis?.partiallyMatchingSkills)}
            {renderList("Missing Skills", lastResume.skillGapAnalysis?.missingSkills)}
          </div>

          {/* Right Column: Chart and Actions */}
          <div className={styles.rightColumn}>
            <div className={styles.chartCard}>
              <h3>Skill Gap Distribution</h3>
              <div className={styles.chartContainer} ref={chartRef}>
                <Pie data={skillGapChartData} options={{ responsive: true, maintainAspectRatio: true }} />
              </div>
            </div>
            <div className={styles.actions}>
              <button onClick={downloadPDF} className={styles.actionButton}>Download Report (PDF)</button>
              <button onClick={() => navigate('/upload')} className={`${styles.actionButton} ${styles.secondary}`}>Analyze Another</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Result;
