import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, User, Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SignupPage: React.FC = () => {
  const { signUp } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const res = await signUp(name, email, password);
    setLoading(false);

    if (!res.ok) {
      setError(res.error || 'Could not create account.');
    } else {
      navigate('/scan');
    }
  };

  return (
    <section className="min-h-[calc(100vh-65px)] flex items-center justify-center bg-gradient-to-b from-[#F2FBF7] via-white to-[#F2FBF7]/50 px-4 py-6 animate-fade-up">
      <div className="max-w-md w-full bg-white rounded-3xl p-7 sm:p-8 shadow-xl shadow-[#059669]/10 border border-[#059669]/15">
        <div className="flex flex-col items-center text-center mb-5">
          <div className="w-12 h-12 rounded-2xl bg-[#059669] flex items-center justify-center shadow-md shadow-[#059669]/20 mb-3">
            <ShieldCheck className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#1E293B]">Create Account</h1>
          <p className="text-sm text-[#1E293B]/65 mt-1">
            Get your own private ScamShield workspace & history
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="signup-name" className="text-xs font-bold text-[#1E293B] block mb-1">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#059669] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="signup-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-xl bg-[#F2FBF7]/60 border border-[#059669]/20 focus:border-[#059669] focus:bg-white focus:outline-none pl-10 pr-4 py-2.5 text-sm text-[#1E293B]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-email" className="text-xs font-bold text-[#1E293B] block mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#059669] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="signup-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-[#F2FBF7]/60 border border-[#059669]/20 focus:border-[#059669] focus:bg-white focus:outline-none pl-10 pr-4 py-2.5 text-sm text-[#1E293B]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-password" className="text-xs font-bold text-[#1E293B] block mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#059669] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="signup-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-xl bg-[#F2FBF7]/60 border border-[#059669]/20 focus:border-[#059669] focus:bg-white focus:outline-none pl-10 pr-4 py-2.5 text-sm text-[#1E293B]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-confirm" className="text-xs font-bold text-[#1E293B] block mb-1">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#059669] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="signup-confirm"
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full rounded-xl bg-[#F2FBF7]/60 border border-[#059669]/20 focus:border-[#059669] focus:bg-white focus:outline-none pl-10 pr-4 py-2.5 text-sm text-[#1E293B]"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#059669] hover:bg-[#10B981] text-white font-bold text-sm shadow-md shadow-[#059669]/20 transition-all cursor-pointer"
          >
            Create Account
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-[#1E293B]/65 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-[#059669] hover:text-[#10B981]">
            Sign In
          </Link>
        </p>
      </div>
    </section>
  );
};
