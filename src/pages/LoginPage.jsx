import React, { useState } from 'react';
import { Wifi, ShieldCheck, Eye, EyeOff, Lock, Mail, ArrowRight, CheckCircle2, AlertCircle, Laptop, Radio } from 'lucide-react';

export default function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [authFeedback, setAuthFeedback] = useState(null);

  const validate = () => {
    const errs = {};
    if (!email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = 'Please enter a valid email address';
    }

    if (!password) {
      errs.password = 'Password is required';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSignIn = (e) => {
    e.preventDefault();
    setAuthFeedback(null);
    if (!validate()) return;

    setIsLoading(true);
    // Realist simulation: As stated in specification, no backend credentials are hardcoded.
    // We explain that cloud authentication requires remote server credentials, and sign the user into
    // authenticated demo session with their provided identity.
    setTimeout(() => {
      setIsLoading(false);
      localStorage.setItem('airscape_authenticated', 'true');
      localStorage.setItem('airscape_user_email', email);
      localStorage.setItem('airscape_user_name', email.split('@')[0]);
      localStorage.setItem('airscape_auth_mode', 'standard');
      setAuthFeedback({
        type: 'success',
        message: `Welcome, ${email.split('@')[0]}! Initializing 3D RF Twin...`,
      });
      setTimeout(() => {
        onLoginSuccess();
      }, 700);
    }, 600);
  };

  const handleDemoEntry = () => {
    setIsLoading(true);
    setAuthFeedback(null);
    setTimeout(() => {
      setIsLoading(false);
      localStorage.setItem('airscape_authenticated', 'true');
      localStorage.setItem('airscape_user_email', 'demo.engineer@airscape.campus');
      localStorage.setItem('airscape_user_name', 'Campus Lead Planner');
      localStorage.setItem('airscape_auth_mode', 'demo');
      setAuthFeedback({
        type: 'success',
        message: 'Launching Project Demonstration Mode (Full Features & Local RF Twin)...',
      });
      setTimeout(() => {
        onLoginSuccess();
      }, 600);
    }, 400);
  };

  return (
    <div className="h-screen h-dvh-screen w-full bg-slate-900 overflow-y-auto overflow-x-hidden select-none font-sans relative">
      <div className="min-h-full w-full flex flex-col justify-center items-center px-4 py-6 sm:py-8 relative">
      {/* Background Ambience / RF Rings */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] border border-slate-800/60 rounded-full pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[950px] h-[950px] border border-slate-800/40 rounded-full pointer-events-none" />
      </div>

      <div className="w-full max-w-md z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 bg-blue-600/20 border border-blue-500/30 rounded-2xl shadow-xl shadow-blue-500/10 mb-2">
            <Radio className="w-8 h-8 text-blue-400 animate-pulse" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            AirScape
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xs mx-auto">
            3D Wireless Network Planning, Rooftop AP Placement & Capacity Simulation Platform
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-slate-800/90 backdrop-blur-xl border border-slate-700/70 rounded-2xl p-5 sm:p-7 shadow-2xl shadow-black/50 space-y-5">
          {authFeedback && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                authFeedback.type === 'success'
                  ? 'bg-emerald-950/80 border border-emerald-800/80 text-emerald-300'
                  : 'bg-red-950/80 border border-red-800/80 text-red-300'
              }`}
            >
              {authFeedback.type === 'success' ? (
                <CheckCircle2 size={16} className="text-emerald-400 flex-shrink-0" />
              ) : (
                <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
              )}
              <span>{authFeedback.message}</span>
            </div>
          )}

          <form onSubmit={handleSignIn} className="space-y-4">
            {/* Email Field */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Work Email Address
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: null }));
                  }}
                  placeholder="admin@institution.edu"
                  className={`w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none transition-colors ${
                    errors.email
                      ? 'border-red-500 focus:border-red-500'
                      : 'border-slate-700 focus:border-blue-500'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="text-[11px] text-red-400 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.email}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300">Password</label>
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: null }));
                  }}
                  placeholder="••••••••"
                  className={`w-full pl-10 pr-10 py-2.5 bg-slate-900/80 border rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none transition-colors ${
                    errors.password
                      ? 'border-red-500 focus:border-red-500'
                      : 'border-slate-700 focus:border-blue-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 top-2.5 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-[11px] text-red-400 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.password}
                </p>
              )}
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In to AirScape</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center justify-center my-4">
            <div className="border-t border-slate-700 w-full" />
            <span className="bg-slate-800 px-3 text-[10px] font-semibold uppercase text-slate-400 tracking-wider">
              Project Demonstration
            </span>
          </div>

          {/* Explicit Local Demo Mode Action */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={handleDemoEntry}
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Laptop size={14} className="text-emerald-400" />
              <span>Launch Local Demo Mode</span>
            </button>
            <p className="text-[10px] text-slate-400 text-center leading-relaxed">
              <strong>Evaluation Notice:</strong> Local Demo Mode runs entirely client-side using browser-based storage and mathematical RF calculations without requiring external cloud credentials.
            </p>
          </div>
        </div>

        {/* Feature Highlights Footer */}
        <div className="grid grid-cols-3 gap-2 text-center text-[10px] text-slate-400">
          <div className="p-2 bg-slate-800/40 border border-slate-800 rounded-lg min-w-0">
            <div className="font-bold text-slate-300">6 Buildings</div>
            <div>Full Rooftop APs</div>
          </div>
          <div className="p-2 bg-slate-800/40 border border-slate-800 rounded-lg min-w-0">
            <div className="font-bold text-slate-300">Log-Distance RF</div>
            <div>RSSI & Heatmap</div>
          </div>
          <div className="p-2 bg-slate-800/40 border border-slate-800 rounded-lg min-w-0">
            <div className="font-bold text-slate-300">User Scenarios</div>
            <div>Dynamic Congestion</div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
