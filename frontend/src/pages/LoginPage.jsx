import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import accountantImg from '../assets/login/accountant-login-illustration.png';
import AnimatedHeading from '../components/AnimatedHeading.jsx';

const LoginPage = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5000/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem("isAuthenticated", "true");
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate("/dashboard");
      } else {
        setError(data.message || "Invalid credentials");
      }
    } catch (err) {
      setError("Failed to connect to the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-wrapper min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 relative overflow-hidden">
      {/* Animated Gradient Background */}
      <div className="absolute inset-0 z-0 animate-login-gradient pointer-events-none" aria-hidden="true"></div>
      <style>{`
        .login-wrapper .animate-login-gradient {
          background: linear-gradient(120deg,rgb(219, 209, 228) 0%, #ffffff 50%, #dbeafe 100%);
          background-size: 200% 200%;
          animation: loginGradientMove 8s ease-in-out infinite;
        }
        .dark .login-wrapper .animate-login-gradient {
          background: linear-gradient(120deg,rgb(90, 113, 150) 0%,rgb(167, 191, 224) 50%, #0ea5e9 100%);
        }
        @keyframes loginGradientMove {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @media (prefers-reduced-motion: reduce) {
          .login-wrapper .animate-login-gradient {
            animation: none !important;
          }
        }
      `}</style>
      <div className="relative z-10 flex w-full max-w-4xl h-[600px] max-h-[90vh] rounded-[2.5rem] shadow-2xl overflow-hidden bg-white/80 dark:bg-gray-800/80 backdrop-blur-md">
        {/* Left: Login Form */}
        <div className="flex-1 flex flex-col justify-center p-8 md:p-12 lg:p-16">
        <AnimatedHeading text="Welcome Back to Uruti Fees Manager!" />
        {/*<div className="flex-1 flex flex-col justify-center p-8 md:p-12 lg:p-16">
          <h2 className="text-2xl font-bold mb-6 text-center text-blue-600 dark:text-blue-400">
            Welcome to Fees Manager
          </h2>
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}*/}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-gray-700 dark:text-gray-200 mb-1" htmlFor="username">
                Username
              </label>
              <input
                id="username"
                type="text"
                className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 dark:text-gray-200 mb-1" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition ${
                isLoading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {isLoading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
        {/* Right: Illustration Panel */}
        <div className="hidden md:flex flex-col items-center justify-center flex-1 bg-gradient-to-tr from-blue-50 via-white to-blue-100 dark:from-blue-900 dark:via-blue-950 dark:to-blue-800 p-8 lg:p-12 relative h-full">
          <img
            src={accountantImg}
            alt=""
            aria-hidden="true"
            className="object-contain max-w-xs w-full h-auto drop-shadow-xl mb-6 rounded-xl"
            style={{ boxShadow: '0 0 0 8px rgba(37, 99, 235, 0.10)' }}
          />
          <div className="text-center">
            <div className="text-xl font-semibold text-blue-700 dark:text-blue-300 mb-2">
              Manage School Fees Anywhere
            </div>
            <div className="text-gray-600 dark:text-gray-300 text-base">
              Work faster. Stay accurate. Collect on time.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;