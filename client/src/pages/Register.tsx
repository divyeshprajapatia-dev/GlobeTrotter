import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { User } from 'lucide-react';

export default function Register() {
  const [formData, setFormData] = useState({
    username: '', email: '', password: '', firstName: '', lastName: '', phone: '', city: '', country: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/register', formData);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4">
      <div className="max-w-xl w-full bg-slate-800 border border-slate-700 rounded-2xl p-8 shadow-2xl">
        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 bg-slate-700 rounded-full flex items-center justify-center border-2 border-slate-500">
            <User className="w-10 h-10 text-slate-300" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-center mb-6">User Registration</h2>
        {error && <div className="bg-red-500/20 text-red-400 p-3 rounded mb-4 text-sm">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="First Name"
              className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 focus:outline-none focus:border-blue-500 text-white"
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            />
            <input
              type="text"
              placeholder="Last Name"
              className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 focus:outline-none focus:border-blue-500 text-white"
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Username"
              className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 focus:outline-none focus:border-blue-500 text-white"
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Email Address"
              className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 focus:outline-none focus:border-blue-500 text-white"
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input
              type="password"
              placeholder="Password"
              className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 focus:outline-none focus:border-blue-500 text-white"
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Phone Number"
              className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 focus:outline-none focus:border-blue-500 text-white"
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="City"
              className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 focus:outline-none focus:border-blue-500 text-white"
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            />
            <input
              type="text"
              placeholder="Country"
              className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 focus:outline-none focus:border-blue-500 text-white"
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
            />
          </div>
          <textarea
            placeholder="Additional Information..."
            rows={3}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 focus:outline-none focus:border-blue-500 text-white"
          />
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 font-semibold py-2.5 rounded-lg transition">
            Register User
          </button>
        </form>
        <p className="mt-4 text-center text-slate-400 text-sm">
          Already registered? <Link to="/" className="text-blue-400 hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
}