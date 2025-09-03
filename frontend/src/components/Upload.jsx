import React, { useRef, useState, useCallback } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FiFileText, FiUploadCloud, FiTrash2, FiCpu } from 'react-icons/fi';
import styles from '../Style/Upload.module.css';

export default function Upload() {
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isUploaded, setIsUploaded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const selectFile = useCallback((selectedFile) => {
    if (selectedFile) {
      setFile(selectedFile);
      toast.success(`Selected file: ${selectedFile.name}`);
    }
  }, []);

  const handleFileChange = (e) => selectFile(e.target.files[0]);
  const handleRemoveFile = () => {
    if (!file) return;
    toast.error(`Removed file: ${file.name}`);
    setFile(null);
    setIsUploaded(false);
    if (fileInputRef.current) fileInputRef.current.value = null;
  };

  const handleUpload = async () => {
    if (!file || !description.trim()) return toast.error('Please provide both a resume and job description.');

    setIsUploading(true);
    const formData = new FormData();
    formData.append('resume', file);
    formData.append('jobDescription', description);

    try {
      const { data } = await axios.post('http://localhost:8000/api/v1/analyze/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        withCredentials: true,
      });
      if (data.success) {
        setIsUploaded(true);
        toast.success('Resume uploaded successfully!');
      } else {
        toast.error(data.message || 'Unknown error occurred.');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload. Check server connection.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleGenerate = async () => {
    toast.loading('Analyzing your documents...');
    try {
      const { data } = await axios.get('http://localhost:8000/api/v1/insights/generate-insights', {
        withCredentials: true,
      });
      toast.dismiss();
      if (data.success) {
        toast.success('Analysis complete! Redirecting...');
        navigate('/result');
      } else {
        toast.error('Could not generate analysis. Try again.');
      }
    } catch (error) {
      toast.dismiss();
      console.error('Analysis error:', error);
      toast.error('Error during analysis.');
    }
  };

  // Drag-and-drop handlers
  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    selectFile(e.dataTransfer.files[0]);
  };

  return (
    <div className={styles.uploadPage}>
      <Toaster position="top-center" />
      <nav className={styles.navbar}>
        <h1 onClick={() => navigate('/')} className={styles.logo}>Resume Analyzer AI</h1>
      </nav>

      <main className={styles.mainContent}>
        <div className={styles.contentWrapper}>
          <header className={styles.headerSection}>
            <h2>Get a Competitive Edge</h2>
            <p>Provide your resume and job description. Our AI will analyze your match score and improvement areas.</p>
          </header>

          <div className={styles.formContainer}>
            {/* Job Description */}
            <div className={styles.step}>
              <label htmlFor="job-description">Step 1: Paste the Job Description</label>
              <textarea
                id="job-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Paste the job description here..."
                rows={8}
                disabled={isUploaded}
              />
            </div>

            {/* Resume Upload */}
            <div className={styles.step}>
              <label>Step 2: Upload Your Resume</label>
              {!file ? (
                <div
                  className={`${styles.dropzone} ${isDragging ? styles.dropzoneActive : ''}`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current.click()}
                >
                  <FiUploadCloud size={48} className={styles.uploadIcon} />
                  <p>
                    <strong>Drag & drop your file here</strong> or click to browse (PDF, DOC, DOCX)
                  </p>
                  <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange} hidden />
                </div>
              ) : (
                <div className={styles.filePreview}>
                  <div className={styles.fileIcon}><FiFileText size={24} /></div>
                  <div className={styles.fileInfo}>
                    <span className={styles.fileName}>{file.name}</span>
                    <span className={styles.fileSize}>{(file.size / 1024).toFixed(2)} KB</span>
                  </div>
                  <button onClick={handleRemoveFile} className={styles.removeButton}><FiTrash2 size={18} /></button>
                </div>
              )}
            </div>
          </div>

          {/* Action Button */}
          <div className={styles.actionButtonContainer}>
            <button
              onClick={isUploaded ? handleGenerate : handleUpload}
              disabled={!file || !description || isUploading}
              className={`${styles.actionButton} ${isUploaded ? styles.generateReady : ''} ${isUploading ? styles.uploading : ''}`}
            >
              {isUploading ? (
                <>
                  <div className={styles.spinner}></div>
                  <span>Uploading...</span>
                </>
              ) : isUploaded ? (
                <>
                  <FiCpu size={20} />
                  <span>Generate AI Insights</span>
                </>
              ) : (
                <span>Upload & Analyze</span>
              )}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
