import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { createSocket } from '../utils/socket';
import API from '../utils/api';

function Interview() {
  const { interviewId } = useParams();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [connected, setConnected] = useState(false);
  const [waitingForAI, setWaitingForAI] = useState(true);
  const [stopping, setStopping] = useState(false);
  const [error, setError] = useState('');

  const socketRef = useRef(null);
  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);

      utterance.rate = 0.9;

      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    });
  }, [messages, waitingForAI]);

  useEffect(() => {
    const socket = createSocket();

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      setWaitingForAI(true);
      setError('');

      socket.emit('join-interview', { interviewId });
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error.message);

      setConnected(false);
      setWaitingForAI(false);
      setError(error.message);
    });

    socket.on('disconnect', () => {
      setConnected(false);
      setWaitingForAI(false);
    });

    socket.on('ai-response', (data) => {
      setMessages(prev => [
        ...prev,
        { role: 'ai', text: data.message }
      ]);

      setWaitingForAI(false);

      speakText(data.message);
    });

    socket.on('error', (data) => {
      setWaitingForAI(false);
      setError(data.message || 'Something went wrong');
    });

    socket.connect();

    // Speech recognition
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();

      recognitionRef.current = recognition;

      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-IN';

      recognition.onresult = (event) => {
        const transcript =
          event.results[0][0].transcript.trim();

        setIsRecording(false);

        if (!transcript) return;

        if (!socket.connected) {
          setError('Connection lost. Please try again.');
          return;
        }

        setMessages(prev => [
          ...prev,
          { role: 'user', text: transcript }
        ]);

        setWaitingForAI(true);

        socket.emit('user-message', {
          interviewId,
          message: transcript
        });
      };

      recognition.onerror = (event) => {
        setIsRecording(false);

        console.error('Speech recognition:', event.error);

        if (
          event.error !== 'no-speech' &&
          event.error !== 'aborted'
        ) {
          setError(`Speech recognition error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setIsRecording(false);
      };
    }

    // Cleanup when leaving interview
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;

        recognitionRef.current.abort();
        recognitionRef.current = null;
      }

      socket.removeAllListeners();
      socket.disconnect();

      socketRef.current = null;

      window.speechSynthesis?.cancel();
    };

  }, [interviewId]);

  const startRecording = () => {
    if (!recognitionRef.current) {
      setError('Speech recognition is unavailable. Try Chrome.');
      return;
    }

    if (!connected || waitingForAI || stopping) return;

    try {
      setError('');

      window.speechSynthesis?.cancel();

      recognitionRef.current.start();

      setIsRecording(true);

    } catch (error) {
      setIsRecording(false);
      setError('Unable to start recording');
    }
  };

  const handleStopInterview = async () => {
    try {
      setStopping(true);

      recognitionRef.current?.abort();

      await API.post(`/interview/stop/${interviewId}`);

      socketRef.current?.disconnect();

      window.speechSynthesis?.cancel();

      navigate('/dashboard', { replace: true });

    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Error stopping interview'
      );
    } finally {
      setStopping(false);
    }
  };

  return (
    <div className="flex h-dvh flex-col bg-slate-50">

      {/* Interviewer Section */}
      <section className="shrink-0 px-4 py-5 text-center">

        <img
          src="https://cdn-icons-png.flaticon.com/512/2922/2922510.png"
          alt="AI Interviewer"
          className="mx-auto h-20 w-20 rounded-full shadow-md"
        />

        <h2 className="mt-3 text-xl font-semibold text-gray-800">
          Your AI Interviewer
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          I will ask questions and guide your interview.
          Speak clearly!
        </p>

      </section>

      {/* Header */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 bg-blue-600 px-5 py-4 text-white">

        <div>
          <h1 className="text-lg font-semibold">
            🎤 Interview in Progress
          </h1>

          <div className="mt-1 flex items-center gap-2 text-xs">

            <span
              className={`h-2 w-2 rounded-full ${
                connected ? 'bg-green-300' : 'bg-red-300'
              }`}
            />

            {connected ? 'Connected' : 'Disconnected'}

          </div>
        </div>

        <button
          onClick={handleStopInterview}
          disabled={stopping}
          className="cursor-pointer rounded-lg bg-red-500 px-4 py-2 font-semibold hover:bg-red-600 disabled:opacity-50"
        >
          {stopping ? 'Ending...' : '⛔ End Interview'}
        </button>

      </header>

      {/* Error Message */}
      {error && (
        <div className="flex items-center justify-between gap-3 border-b border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700">

          <span>{error}</span>

          <button
            onClick={() => setError('')}
            className="cursor-pointer font-bold"
          >
            ✕
          </button>

        </div>
      )}

      {/* Chat Window */}
      <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 md:p-6">

        {messages.length === 0 && (
          <p className="mt-10 text-center text-gray-500">
            Waiting for the AI interviewer to begin...
          </p>
        )}

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`max-w-[90%] rounded-xl px-5 py-4 shadow-sm md:max-w-[75%] ${
              msg.role === 'user'
                ? 'self-end bg-blue-600 text-white'
                : 'self-start bg-white text-gray-800'
            }`}
          >

            <div className="mb-2 text-sm font-bold">
              {msg.role === 'user'
                ? '👤 You'
                : '🤖 AI Interviewer'}
            </div>

            <p className="whitespace-pre-wrap wrap-break-word leading-relaxed">
              {msg.text}
            </p>

          </div>
        ))}

        {waitingForAI && connected && (
          <div className="self-start rounded-xl bg-white px-5 py-3 text-sm text-gray-500 shadow-sm">

            <span className="animate-pulse">
              🤖 AI is thinking...
            </span>

          </div>
        )}

        <div ref={messagesEndRef} />

      </main>

      {/* Recording Controls */}
      <footer className="shrink-0 border-t border-gray-200 bg-white p-5 text-center">

        <p className="mb-3 text-sm text-gray-600">

          {isRecording
            ? '🎙️ Listening... speak now!'
            : waitingForAI
              ? 'Waiting for AI response...'
              : 'Press the button and answer the question'}

        </p>

        <button
          onClick={startRecording}
          disabled={
            isRecording ||
            waitingForAI ||
            !connected ||
            stopping
          }
          className={`cursor-pointer rounded-full px-9 py-4 text-lg font-bold text-white shadow-md transition disabled:cursor-not-allowed disabled:opacity-60 ${
            isRecording
              ? 'animate-pulse bg-red-600'
              : 'bg-green-600 hover:bg-green-700'
          }`}
        >
          {isRecording
            ? '🔴 Recording...'
            : '🎤 Start Speaking'}
        </button>

      </footer>

    </div>
  );
}

export default Interview;