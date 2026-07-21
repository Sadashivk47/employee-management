import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useToast } from './Toast';
import { authService } from '../services/api';
import { Lock, User, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

const loginSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(5, 'Password must be at least 5 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setLoading(true);
    try {
      await authService.login(data.username, data.password);
      showToast('Successfully logged in!', 'success');
      navigate('/');
    } catch (err: any) {
      console.error(err);
      showToast(err.response?.data?.message || err.message || 'Invalid username or password', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="login-page-container" className="min-h-screen bg-[#091426] flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Abstract Background Accents */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-blue-900/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-indigo-900/20 blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        id="login-card"
        className="w-full max-w-md bg-slate-900/80 border border-slate-800/80 backdrop-blur-xl rounded-2xl p-8 shadow-2xl relative z-10"
      >
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20 mb-4">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold font-headline text-white tracking-tight">
            Employee Directory Portal
          </h1>
          <p className="text-slate-400 text-sm mt-2">
            Internal Administrative Access
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" id="login-form">
          {/* Username Input */}
          <div className="space-y-2">
            <label htmlFor="username-input" className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
              Username
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                <User className="h-5 w-5" />
              </span>
              <input
                id="username-input"
                type="text"
                placeholder="Enter admin username"
                {...register('username')}
                className={`w-full bg-slate-950 border ${
                  errors.username ? 'border-rose-500' : 'border-slate-800 focus:border-blue-500'
                } rounded-xl py-3 pl-11 pr-4 text-white placeholder-slate-500 text-sm outline-none transition-all focus:ring-2 focus:ring-blue-500/20`}
              />
            </div>
            {errors.username && (
              <p className="text-rose-400 text-xs mt-1" id="username-error">
                {errors.username.message}
              </p>
            )}
          </div>

          {/* Password Input */}
          <div className="space-y-2">
            <label htmlFor="password-input" className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                <Lock className="h-5 w-5" />
              </span>
              <input
                id="password-input"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                {...register('password')}
                className={`w-full bg-slate-950 border ${
                  errors.password ? 'border-rose-500' : 'border-slate-800 focus:border-blue-500'
                } rounded-xl py-3 pl-11 pr-11 text-white placeholder-slate-500 text-sm outline-none transition-all focus:ring-2 focus:ring-blue-500/20`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-white transition-colors"
                id="toggle-password-btn"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-rose-400 text-xs mt-1" id="password-error">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Login Button */}
          <button
            id="login-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl py-3.5 px-4 font-semibold text-sm transition-all shadow-lg shadow-blue-500/10 hover:shadow-blue-500/25 active:scale-[0.98] disabled:opacity-75 disabled:pointer-events-none"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Authenticating...
              </>
            ) : (
              'Sign In to Portal'
            )}
          </button>
        </form>

        {/* Help Notice / Credentials */}
        <div className="mt-8 pt-6 border-t border-slate-800/80 text-center">
          <p className="text-xs text-slate-500">
            For demonstration and preview, use credential:
          </p>
          <div className="inline-flex gap-4 mt-2 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-blue-400">
            <span>user: <strong className="text-slate-300">admin</strong></span>
            <span>pass: <strong className="text-slate-300">admin123</strong></span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
