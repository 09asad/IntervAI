
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [starting, setStarting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [interviewMode, setInterviewMode] = useState('general');
  const [resumeFile, setResumeFile] = useState(null);
  const [uploadedResume, setUploadedResume] = useState(null);
  const [uploadError, setUploadError] = useState('');

  const [interviewData, setInterviewData] = useState({
    position: '',
    experience: '',
    difficulty: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setInterviewData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Select and validate resume
  const handleResumeChange = (e) => {
    const file = e.target.files?.[0];

    setUploadError('');
    setUploadedResume(null);
    setResumeFile(null);

    if (!file) return;

    if (file.type !== 'application/pdf') {
      setUploadError('Only PDF files are allowed');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Resume size must not exceed 5 MB');
      e.target.value = '';
      return;
    }

    setResumeFile(file);
  };

  // Upload resume to backend
  const handleResumeUpload = async () => {
    if (!resumeFile || uploading || starting) return;

    try {
      setUploading(true);
      setUploadError('');

      const formData = new FormData();

      formData.append('resume', resumeFile);

      const response = await API.post(
        '/resume/upload',
        formData
      );

      setUploadedResume(response.data.resume);

    } catch (error) {
      setUploadError(
        error.response?.data?.message ||
        'Failed to upload resume'
      );
    } finally {
      setUploading(false);
    }
  };

  // Start interview
  const handleStartInterview = async () => {
    if (starting || uploading) return;

    if (
      !interviewData.position.trim() ||
      !interviewData.experience ||
      !interviewData.difficulty
    ) {
      alert('Please fill in all fields');
      return;
    }

    if (
      interviewMode === 'resume' &&
      !uploadedResume
    ) {
      alert('Please upload your resume first');
      return;
    }

    try {
      setStarting(true);

      const payload = {
        ...interviewData,
        interviewMode,
        resumeId:
          interviewMode === 'resume'
            ? uploadedResume.id
            : null
      };

      const response = await API.post(
        '/interview/start',
        payload
      );

      navigate(`/interview/${response.data.interviewId}`);

    } catch (error) {
      alert(
        error.response?.data?.message ||
        'Error starting interview'
      );
    } finally {
      setStarting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/', { replace: true });

    } catch (error) {
      alert('Error logging out');
    }
  };

  if (!user) return <div>Loading...</div>;

  const instructions = [
    'Select your interview mode',
    'Fill in your interview details',
    'Upload your resume if required',
    'Click "Start Interview" to begin',
    'Allow microphone access when prompted',
    'Click the mic button and speak your answer',
    'AI will ask questions and respond via voice'
  ];

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">

      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-blue-600 px-6 py-5 text-white">

        <h1 className="text-xl font-bold md:text-2xl">
          IntervAI - AI-Powered Interview Practice
        </h1>

        <div className="flex gap-3">

          <button
            onClick={() => navigate('/history')}
            className="cursor-pointer rounded-lg bg-white px-4 py-2 font-semibold text-blue-600 hover:bg-blue-50"
          >
            📋 View History
          </button>

          <button
            onClick={handleLogout}
            className="cursor-pointer rounded-lg bg-red-500 px-4 py-2 hover:bg-red-600"
          >
            Logout
          </button>

        </div>
      </header>

      {/* Welcome */}
      <section className="my-8 text-center">
        <h2 className="text-2xl font-semibold text-gray-800">
          Welcome, {user.firstName} {user.lastName}!
        </h2>
      </section>

      <div className="mx-auto grid max-w-6xl items-start gap-6 md:grid-cols-2">

        {/* Interview Setup */}
        <div className="rounded-xl bg-white p-6 shadow-sm md:p-8">

          <div className="mb-4 text-center text-6xl">
            👤
          </div>

          <h3 className="mb-6 text-center text-xl font-bold text-gray-800">
            Interview Setup
          </h3>

          <div className="space-y-5">

            {/* Interview Mode */}
            <div>
              <label className="mb-3 block font-medium text-gray-700">
                Interview Mode
              </label>

              <div className="grid grid-cols-2 gap-3">

                <button
                  type="button"
                  disabled={uploading || starting}
                  onClick={() => setInterviewMode('general')}
                  className={`cursor-pointer rounded-xl border-2 p-4 text-center transition disabled:opacity-50 ${
                    interviewMode === 'general'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <div className="mb-2 text-3xl">💬</div>

                  <div className="text-sm font-semibold text-gray-800">
                    General Interview
                  </div>

                  <p className="mt-1 text-xs text-gray-500">
                    Role-based questions
                  </p>
                </button>

                <button
                  type="button"
                  disabled={uploading || starting}
                  onClick={() => setInterviewMode('resume')}
                  className={`cursor-pointer rounded-xl border-2 p-4 text-center transition disabled:opacity-50 ${
                    interviewMode === 'resume'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <div className="mb-2 text-3xl">📄</div>

                  <div className="text-sm font-semibold text-gray-800">
                    Resume-Based
                  </div>

                  <p className="mt-1 text-xs text-gray-500">
                    Interview using your resume
                  </p>
                </button>

              </div>
            </div>

            {/* Position */}
            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Position
              </label>

              <input
                type="text"
                name="position"
                placeholder="e.g., Software Intern, Data Analyst"
                value={interviewData.position}
                onChange={handleInputChange}
                disabled={starting}
                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Experience */}
            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Experience Level
              </label>

              <select
                name="experience"
                value={interviewData.experience}
                onChange={handleInputChange}
                disabled={starting}
                className="w-full rounded-lg border border-gray-300 bg-white p-3"
              >
                <option value="">Select Experience</option>
                <option value="Fresher">Fresher</option>
                <option value="1-2 years">1-2 years</option>
                <option value="3-5 years">3-5 years</option>
                <option value="5+ years">5+ years</option>
              </select>
            </div>

            {/* Difficulty */}
            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Difficulty Level
              </label>

              <select
                name="difficulty"
                value={interviewData.difficulty}
                onChange={handleInputChange}
                disabled={starting}
                className="w-full rounded-lg border border-gray-300 bg-white p-3"
              >
                <option value="">Select Difficulty</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            {/* Resume Upload */}
            {interviewMode === 'resume' && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">

                <label className="mb-2 block font-semibold text-gray-800">
                  Upload Your Resume
                </label>

                <p className="mb-4 text-sm text-gray-500">
                  PDF format only. Maximum file size: 5 MB.
                </p>

                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleResumeChange}
                  disabled={uploading || starting}
                  className="w-full rounded-lg border border-gray-300 bg-white p-2 text-sm text-gray-600 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-blue-100 file:px-3 file:py-2 file:font-semibold file:text-blue-700"
                />

                {resumeFile && !uploadedResume && (
                  <button
                    type="button"
                    onClick={handleResumeUpload}
                    disabled={uploading || starting}
                    className="mt-3 w-full cursor-pointer rounded-lg bg-blue-600 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {uploading
                      ? 'Uploading Resume...'
                      : 'Upload Resume'}
                  </button>
                )}

                {uploadError && (
                  <div className="mt-3 rounded-lg bg-red-100 p-3 text-sm text-red-700">
                    {uploadError}
                  </div>
                )}

                {uploadedResume && (
                  <div className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3">

                    <p className="font-semibold text-green-700">
                      ✓ Resume uploaded successfully
                    </p>

                    <p className="mt-1 wrap-break-word text-sm text-gray-600">
                      {uploadedResume.fileName}
                    </p>

                    <p className="text-xs text-gray-500">
                      {(uploadedResume.fileSize / 1024).toFixed(2)} KB
                    </p>

                  </div>
                )}

              </div>
            )}

            {/* Start Interview */}
            <button
              onClick={handleStartInterview}
              disabled={
                starting ||
                uploading ||
                (interviewMode === 'resume' && !uploadedResume)
              }
              className="w-full cursor-pointer rounded-full bg-green-600 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {starting
                ? 'Starting Interview...'
                : 'Start Interview'}
            </button>

          </div>
        </div>

        {/* Instructions */}
        <div className="rounded-xl bg-white p-8 shadow-sm">

          <h3 className="mb-6 text-center text-xl font-bold text-gray-800">
            How It Works
          </h3>

          <div className="space-y-5">

            {instructions.map((instruction, index) => (
              <div
                key={index}
                className="flex items-center gap-4"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-500 font-bold text-white">
                  {index + 1}
                </span>

                <span className="text-gray-700">
                  {instruction}
                </span>
              </div>
            ))}

          </div>

          {/* Resume Information */}
          <div className="mt-8 rounded-xl border border-blue-100 bg-blue-50 p-5">

            <h4 className="mb-2 font-semibold text-blue-800">
              📄 Resume-Based Interviews
            </h4>

            <p className="text-sm leading-relaxed text-gray-600">
              Upload your resume to prepare for personalized
              interviews based on your technical skills,
              projects, education and professional experience.
            </p>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;
