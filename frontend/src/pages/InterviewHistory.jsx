import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

function InterviewHistory() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.id) return;

    const controller = new AbortController();

    const fetchInterviews = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await API.get(
          `/interviews/user/${user.id}`,
          { signal: controller.signal }
        );

        setInterviews(response.data.interviews);

      } catch (error) {
        if (error.code === 'ERR_CANCELED') return;

        console.error('Error fetching interviews:', error);

        setError(
          error.response?.data?.message ||
          'Unable to fetch interviews'
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchInterviews();

    return () => controller.abort();

  }, [user?.id]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const completed = interviews.filter(
    interview => !interview.isStart
  ).length;

  const inProgress = interviews.filter(
    interview => interview.isStart
  ).length;

  const stats = [
    { label: 'Total Interviews', value: interviews.length },
    { label: 'Completed', value: completed },
    { label: 'In Progress', value: inProgress }
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-100">

        <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />

        <h2 className="text-xl font-semibold text-gray-700">
          Loading interviews...
        </h2>

      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">

      {/* Header */}
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-blue-600 px-6 py-5 text-white">

        <h1 className="text-2xl font-bold">
          Interview History
        </h1>

        <button
          onClick={() => navigate('/dashboard')}
          className="cursor-pointer rounded-lg bg-white px-4 py-2 font-semibold text-blue-600 hover:bg-blue-50"
        >
          ← Back to Dashboard
        </button>

      </header>

      <main className="mx-auto max-w-6xl">

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
            {error}
          </div>
        ) : (
          <>

            {/* Statistics */}
            <section className="mb-8 rounded-xl bg-white p-6 shadow-sm">

              <h2 className="mb-5 text-xl font-bold text-gray-800">
                Your Statistics
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                {stats.map(stat => (
                  <div
                    key={stat.label}
                    className="rounded-lg bg-slate-50 p-5 text-center"
                  >

                    <div className="text-4xl font-bold text-blue-600">
                      {stat.value}
                    </div>

                    <p className="mt-2 text-sm text-gray-500">
                      {stat.label}
                    </p>

                  </div>
                ))}

              </div>
            </section>

            <h2 className="mb-5 text-xl font-bold text-gray-800">
              Your Interviews
            </h2>

            {interviews.length === 0 ? (

              <div className="rounded-xl bg-white p-12 text-center shadow-sm">

                <p className="mb-5 text-gray-600">
                  No interviews yet. Start your first interview
                  from the dashboard!
                </p>

                <button
                  onClick={() => navigate('/dashboard')}
                  className="cursor-pointer rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                >
                  Go to Dashboard
                </button>

              </div>

            ) : (

              <div className="grid gap-5 md:grid-cols-2">

                {interviews.map(interview => (
                  <article
                    key={interview._id}
                    className="rounded-xl bg-white p-6 shadow-sm transition hover:shadow-md"
                  >

                    {/* Card Header */}
                    <div className="mb-4 flex items-start justify-between gap-3 border-b border-gray-100 pb-4">

                      <div>
                        <h3 className="text-xl font-bold text-gray-800">
                          {interview.position}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          {formatDate(interview.createdAt)}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                          interview.isStart
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {interview.isStart
                          ? 'In Progress'
                          : 'Completed'}
                      </span>

                    </div>

                    {/* Interview Details */}
                    <div className="divide-y divide-gray-100 text-sm">

                      {[
                        ['Experience', interview.experience],
                        ['Difficulty', interview.difficulty],
                        ['Messages', interview.chatTranscript?.length || 0]
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="flex justify-between gap-3 py-3"
                        >
                          <span className="font-medium text-gray-500">
                            {label}
                          </span>

                          <span className="text-gray-800">
                            {value}
                          </span>
                        </div>
                      ))}

                    </div>

                    {/* Action Buttons */}
                    <div className="mt-5">

                      {!interview.isStart &&
                        interview.chatTranscript?.length > 0 && (

                          <button
                            onClick={() =>
                              navigate(`/report/${interview._id}`)
                            }
                            className="w-full cursor-pointer rounded-lg bg-green-600 py-3 font-semibold text-white hover:bg-green-700"
                          >
                            📊 Generate Report
                          </button>

                        )}

                      {interview.isStart && (

                        <button
                          onClick={() =>
                            navigate(`/interview/${interview._id}`)
                          }
                          className="w-full cursor-pointer rounded-lg bg-amber-500 py-3 font-semibold text-white hover:bg-amber-600"
                        >
                          Continue Interview
                        </button>

                      )}

                    </div>

                  </article>
                ))}

              </div>

            )}

          </>
        )}

      </main>
    </div>
  );
}

export default InterviewHistory;