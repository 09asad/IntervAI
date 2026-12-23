import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [starting, setStarting] = useState(false);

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

  const handleStartInterview = async () => {
    if (
      !interviewData.position.trim() ||
      !interviewData.experience ||
      !interviewData.difficulty
    ) {
      alert('Please fill in all fields');
      return;
    }

    try {
      setStarting(true);

      const response = await API.post(
        '/interview/start',
        interviewData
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
    'Fill in your interview details',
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
          AI Interview Practice Tool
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

      <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">

        {/* Interview Setup */}
        <div className="rounded-xl bg-white p-8 shadow-sm">

          <div className="mb-4 text-center text-6xl">
            👤
          </div>

          <h3 className="mb-6 text-center text-xl font-bold text-gray-800">
            Interview Setup
          </h3>

          <div className="space-y-5">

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
                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Experience Level
              </label>

              <select
                name="experience"
                value={interviewData.experience}
                onChange={handleInputChange}
                className="w-full rounded-lg border border-gray-300 bg-white p-3"
              >
                <option value="">Select Experience</option>
                <option value="Fresher">Fresher</option>
                <option value="1-2 years">1-2 years</option>
                <option value="3-5 years">3-5 years</option>
                <option value="5+ years">5+ years</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Difficulty Level
              </label>

              <select
                name="difficulty"
                value={interviewData.difficulty}
                onChange={handleInputChange}
                className="w-full rounded-lg border border-gray-300 bg-white p-3"
              >
                <option value="">Select Difficulty</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <button
              onClick={handleStartInterview}
              disabled={starting}
              className="w-full cursor-pointer rounded-full bg-green-600 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {starting ? 'Starting Interview...' : 'Start Interview'}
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
        </div>

      </div>
    </div>
  );
}

export default Dashboard;