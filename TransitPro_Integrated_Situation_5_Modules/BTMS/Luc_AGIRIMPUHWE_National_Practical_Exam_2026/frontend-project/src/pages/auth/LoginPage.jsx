import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Lock, Eye, EyeOff, Bus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/authAPI';
import toast from 'react-hot-toast';
import { Spinner } from '../../components/UI';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [view, setView] = useState('login'); // 'login' | 'reset'
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginErrors, setLoginErrors] = useState({});

  const [resetForm, setResetForm] = useState({ username: '', resetCode: '', newPassword: '', confirmPassword: '' });
  const [resetErrors, setResetErrors] = useState({});

  const validateLogin = () => {
    const errs = {};
    if (!loginForm.username.trim()) errs.username = 'Username is required';
    if (!loginForm.password) errs.password = 'Password is required';
    else if (loginForm.password.length < 6) errs.password = 'Password must be at least 6 characters';
    setLoginErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validateLogin()) return;
    setLoading(true);
    try {
      await login(loginForm.username, loginForm.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const validateReset = () => {
    const errs = {};
    if (!resetForm.username.trim()) errs.username = 'Username is required';
    if (!resetForm.resetCode || resetForm.resetCode.length !== 8) errs.resetCode = 'Reset code must be exactly 8 characters';
    if (!resetForm.newPassword || resetForm.newPassword.length < 6) errs.newPassword = 'Password must be at least 6 characters';
    if (resetForm.newPassword !== resetForm.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setResetErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (!validateReset()) return;
    setLoading(true);
    try {
      await authAPI.resetPassword({
        username: resetForm.username,
        resetCode: resetForm.resetCode,
        newPassword: resetForm.newPassword,
      });
      toast.success('Password reset successfully');
      setView('login');
      setResetForm({ username: '', resetCode: '', newPassword: '', confirmPassword: '' });
      setResetErrors({});
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, icon: Icon, type = 'text', value, onChange, error, rightEl }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <Icon size={16} />
        </span>
        <input
          type={type}
          value={value}
          onChange={onChange}
          className={`input-field pl-9 ${rightEl ? 'pr-10' : ''} ${error ? 'border-red-400 focus:ring-red-400' : ''}`}
        />
        {rightEl && <span className="absolute right-3 top-1/2 -translate-y-1/2">{rightEl}</span>}
      </div>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-dark via-primary to-primary-light flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary mb-4">
            <Bus size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-primary">TransitPro Rwanda</h1>
          <p className="text-gray-500 text-sm mt-1">Bus Ticket Management System</p>
        </div>

        {view === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <Field
              label="Username"
              icon={User}
              value={loginForm.username}
              onChange={e => setLoginForm(p => ({ ...p, username: e.target.value }))}
              error={loginErrors.username}
            />
            <Field
              label="Password"
              icon={Lock}
              type={showPass ? 'text' : 'password'}
              value={loginForm.password}
              onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))}
              error={loginErrors.password}
              rightEl={
                <button type="button" onClick={() => setShowPass(v => !v)} className="text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
            />
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-2.5">
              {loading ? <><Spinner size="sm" /><span>Signing in...</span></> : 'Sign In'}
            </button>
            <div className="text-center">
              <button type="button" onClick={() => setView('reset')} className="text-sm text-primary hover:underline">
                Forgot Password?
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">Reset Password</h2>
            <Field
              label="Username"
              icon={User}
              value={resetForm.username}
              onChange={e => setResetForm(p => ({ ...p, username: e.target.value }))}
              error={resetErrors.username}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reset Code (8 chars)</label>
              <input
                type="text"
                maxLength={8}
                value={resetForm.resetCode}
                onChange={e => setResetForm(p => ({ ...p, resetCode: e.target.value }))}
                className={`input-field ${resetErrors.resetCode ? 'border-red-400' : ''}`}
              />
              {resetErrors.resetCode && <p className="text-red-500 text-xs mt-1">{resetErrors.resetCode}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
              <input
                type="password"
                value={resetForm.newPassword}
                onChange={e => setResetForm(p => ({ ...p, newPassword: e.target.value }))}
                className={`input-field ${resetErrors.newPassword ? 'border-red-400' : ''}`}
              />
              {resetErrors.newPassword && <p className="text-red-500 text-xs mt-1">{resetErrors.newPassword}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
              <input
                type="password"
                value={resetForm.confirmPassword}
                onChange={e => setResetForm(p => ({ ...p, confirmPassword: e.target.value }))}
                className={`input-field ${resetErrors.confirmPassword ? 'border-red-400' : ''}`}
              />
              {resetErrors.confirmPassword && <p className="text-red-500 text-xs mt-1">{resetErrors.confirmPassword}</p>}
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-2.5">
              {loading ? <><Spinner size="sm" /><span>Resetting...</span></> : 'Reset Password'}
            </button>
            <div className="text-center">
              <button type="button" onClick={() => setView('login')} className="text-sm text-primary hover:underline">
                Back to Login
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 p-3 bg-gray-50 rounded-lg text-xs text-gray-500 text-center">
          <p className="font-medium text-gray-600 mb-1">Default Credentials</p>
          <p>Username: <span className="font-mono font-semibold">admin</span></p>
          <p>Password: <span className="font-mono font-semibold">Admin@1234</span></p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;