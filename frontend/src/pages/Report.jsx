import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../utils/api';

const cardClass = 'rounded-xl bg-white p-6 shadow-sm';
const titleClass = 'mb-5 text-xl font-bold text-gray-800';

function Report() {
  const { interviewId } = useParams();
  const navigate = useNavigate();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const generateReport = async () => {
      try {
        setLoading(true);
        setError('');
        setReport(null);

        const response = await API.post(
          `/interview/report/${interviewId}`,
          {},
          { signal: controller.signal }
        );

        setReport(response.data.report);

      } catch (error) {
        if (error.code === 'ERR_CANCELED') return;

        console.error('Report generation error:', error);

        setError(
          error.response?.data?.message ||
          'Failed to generate report. Please try again.'
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    generateReport();

    return () => controller.abort();

  }, [interviewId, attempt]);

  const getScoreColor = (score) => {
    if (score >= 80) return '#16a34a';
    if (score >= 60) return '#f59e0b';

    return '#ef4444';
  };

  const getPerformanceClass = (level) => {
    const colors = {
      Excellent: 'bg-green-100 text-green-700',
      Good: 'bg-emerald-100 text-emerald-700',
      Average: 'bg-amber-100 text-amber-700',
      'Needs Improvement': 'bg-red-100 text-red-700'
    };

    return colors[level] || 'bg-gray-100 text-gray-700';
  };

  const normalizeScore = (score) => {
    const value = Number(score);

    if (!Number.isFinite(value)) return 0;

    return Math.min(100, Math.max(0, value));
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-100 p-5 text-center">

        <div className="mb-6 h-16 w-16 animate-spin rounded-full border-[6px] border-gray-200 border-t-blue-600" />

        <h2 className="text-2xl font-bold text-gray-800">
          Generating your report...
        </h2>

        <p className="mt-2 text-gray-500">
          AI is analyzing your interview performance
        </p>

      </div>
    );
  }

  // Error state
  if (error || !report) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-100 p-5 text-center">

        <h2 className="mb-3 text-2xl font-bold text-gray-800">
          {error ? 'Report Generation Failed' : 'No Report Available'}
        </h2>

        <p className="mb-6 text-gray-600">
          {error || 'Unable to find your interview report'}
        </p>

        <div className="flex flex-wrap justify-center gap-3">

          <button
            onClick={() => setAttempt(prev => prev + 1)}
            className="cursor-pointer rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Try Again
          </button>

          <button
            onClick={() => navigate('/history')}
            className="cursor-pointer rounded-lg bg-gray-200 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-300"
          >
            Back to History
          </button>

        </div>
      </div>
    );
  }

  const overallScore = normalizeScore(report.overallScore);

  const circumference = 2 * Math.PI * 80;

  const interviewDetails = [
    ['Position', report.position],
    ['Experience', report.experience],
    ['Difficulty', report.difficulty],
    ['Date', new Date(report.interviewDate).toLocaleDateString('en-IN')]
  ];

  const scores = [
    ['Technical Skills', report.technicalScore],
    ['Communication', report.communicationScore],
    ['Confidence', report.confidenceScore],
    ['Problem Solving', report.problemSolvingScore]
  ];

  const statistics = [
    ['Questions Asked', report.questionsAsked],
    ['Answers Given', report.answersGiven],
    ['Avg Response Length', report.averageResponseLength],
    ['Duration', report.interviewDuration]
  ];

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8 print:bg-white print:p-0">

      {/* Header */}
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-blue-600 px-6 py-5 text-white print:bg-white print:text-black">

        <h1 className="text-xl font-bold md:text-2xl">
          📊 Interview Performance Report
        </h1>

        <button
          onClick={() => navigate('/history')}
          className="cursor-pointer rounded-lg bg-white px-4 py-2 font-semibold text-blue-600 hover:bg-blue-50 print:hidden"
        >
          ← Back to History
        </button>

      </header>

      <main className="mx-auto max-w-6xl space-y-6">

        {/* Interview Details */}
        <section className={cardClass}>

          <h2 className={titleClass}>
            Interview Details
          </h2>

          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">

            {interviewDetails.map(([label, value]) => (
              <div key={label}>

                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  {label}
                </p>

                <p className="font-medium text-gray-800">
                  {value}
                </p>

              </div>
            ))}

          </div>
        </section>

        {/* Overall Performance */}
        <section className={`${cardClass} text-center`}>

          <h2 className={titleClass}>
            Overall Performance
          </h2>

          <div className="relative mx-auto h-52 w-52">

            <svg
              viewBox="0 0 200 200"
              className="h-full w-full"
            >

              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="16"
              />

              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke={getScoreColor(overallScore)}
                strokeWidth="16"
                strokeDasharray={circumference}
                strokeDashoffset={
                  circumference * (1 - overallScore / 100)
                }
                strokeLinecap="round"
                transform="rotate(-90 100 100)"
              />

            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">

              <span className="text-5xl font-bold text-gray-800">
                {report.overallScore ?? 'N/A'}
              </span>

              <span className="mt-1 text-gray-500">
                / 100
              </span>

            </div>
          </div>

          <div
            className={`mt-5 inline-block rounded-full px-6 py-2 font-bold ${getPerformanceClass(
              report.performanceLevel
            )}`}
          >
            {report.performanceLevel}
          </div>

        </section>

        {/* Score Breakdown */}
        <section className={cardClass}>

          <h2 className={titleClass}>
            Score Breakdown
          </h2>

          <div className="space-y-6">

            {scores.map(([label, score]) => (
              <div key={label}>

                <div className="mb-2 flex justify-between">

                  <span className="font-semibold text-gray-700">
                    {label}
                  </span>

                  <span
                    className="font-bold"
                    style={{
                      color: getScoreColor(normalizeScore(score))
                    }}
                  >
                    {score == null ? 'N/A' : `${score}%`}
                  </span>

                </div>

                <div className="h-3 overflow-hidden rounded-full bg-gray-200">

                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${normalizeScore(score)}%`,
                      backgroundColor: getScoreColor(
                        normalizeScore(score)
                      )
                    }}
                  />

                </div>

              </div>
            ))}

          </div>
        </section>

        {/* Strengths and Weaknesses */}
        <div className="grid gap-6 md:grid-cols-2">

          <section className={cardClass}>

            <h2 className={titleClass}>
              💪 Strengths
            </h2>

            <ul className="divide-y divide-gray-100">

              {(Array.isArray(report.strengths)
                ? report.strengths
                : []
              ).map((strength, index) => (
                <li
                  key={index}
                  className="flex gap-3 py-3 text-sm leading-relaxed text-gray-700"
                >

                  <span className="font-bold text-green-600">
                    ✓
                  </span>

                  {strength}

                </li>
              ))}

            </ul>
          </section>

          <section className={cardClass}>

            <h2 className={titleClass}>
              📈 Areas for Improvement
            </h2>

            <ul className="divide-y divide-gray-100">

              {(Array.isArray(report.weaknesses)
                ? report.weaknesses
                : []
              ).map((weakness, index) => (
                <li
                  key={index}
                  className="flex gap-3 py-3 text-sm leading-relaxed text-gray-700"
                >

                  <span className="font-bold text-amber-500">
                    •
                  </span>

                  {weakness}

                </li>
              ))}

            </ul>
          </section>

        </div>

        {/* Detailed Feedback */}
        <section className={cardClass}>

          <h2 className={titleClass}>
            📝 Detailed Feedback
          </h2>

          <p className="whitespace-pre-wrap leading-relaxed text-gray-600">
            {report.detailedFeedback}
          </p>

        </section>

        {/* Recommendations */}
        <section className={cardClass}>

          <h2 className={titleClass}>
            🎯 Recommendations
          </h2>

          <div className="space-y-3">

            {(Array.isArray(report.recommendations)
              ? report.recommendations
              : []
            ).map((recommendation, index) => (
              <div
                key={index}
                className="flex items-start gap-4 rounded-lg bg-slate-50 p-4"
              >

                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
                  {index + 1}
                </span>

                <p className="text-sm leading-relaxed text-gray-700">
                  {recommendation}
                </p>

              </div>
            ))}

          </div>
        </section>

        {/* Interview Statistics */}
        <section className={cardClass}>

          <h2 className={titleClass}>
            📊 Interview Statistics
          </h2>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">

            {statistics.map(([label, value]) => (
              <div
                key={label}
                className="rounded-lg bg-slate-50 p-5 text-center"
              >

                <p className="wrap-break-word text-2xl font-bold text-blue-600">
                  {value ?? 'N/A'}
                </p>

                <p className="mt-2 text-xs font-medium uppercase text-gray-500">
                  {label}
                </p>

              </div>
            ))}

          </div>
        </section>

        {/* Action Buttons */}
        <div className="flex flex-wrap justify-center gap-4 py-5 print:hidden">

          <button
            onClick={() => window.print()}
            className="cursor-pointer rounded-lg bg-gray-600 px-6 py-3 font-semibold text-white hover:bg-gray-700"
          >
            🖨️ Print Report
          </button>

          <button
            onClick={() => navigate('/dashboard')}
            className="cursor-pointer rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700"
          >
            🎤 Start New Interview
          </button>

        </div>

      </main>
    </div>
  );
}

export default Report;