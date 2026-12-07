'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    email: '', password: '', role: 'policyholder', first_name: '', last_name: ''
  });
  const [error, setError] = useState('');
  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/users/register`, formData);
      alert('Registration successful! Please login.');
      router.push('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-96">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Create Account</h2>
        {error && <div className="bg-red-100 text-red-700 p-2 rounded mb-4 text-sm">{error}</div>}
        
        <form onSubmit={handleRegister}>
          <div className="mb-3 grid grid-cols-2 gap-2">
            <input 
              type="text" 
              placeholder="First Name" 
              className="w-full px-3 py-2 border rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500" 
              onChange={(e) => setFormData({...formData, first_name: e.target.value})} 
              required 
            />
            <input 
              type="text" 
              placeholder="Last Name" 
              className="w-full px-3 py-2 border rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500" 
              onChange={(e) => setFormData({...formData, last_name: e.target.value})} 
              required 
            />
          </div>
          
          <div className="mb-3">
            <input 
              type="email" 
              placeholder="Email" 
              className="w-full px-3 py-2 border rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500" 
              onChange={(e) => setFormData({...formData, email: e.target.value})} 
              required 
            />
          </div>
          
          <div className="mb-3">
            <input 
              type="password" 
              placeholder="Password" 
              className="w-full px-3 py-2 border rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500" 
              onChange={(e) => setFormData({...formData, password: e.target.value})} 
              required 
            />
          </div>
          
          <div className="mb-6">
            <select 
              className="w-full px-3 py-2 border rounded-lg text-black focus:outline-none focus:ring-2 focus:ring-blue-500" 
              onChange={(e) => setFormData({...formData, role: e.target.value})}
            >
              <option value="policyholder">Policyholder</option>
<option value="admin">Admin</option>
              <option value="underwriter">Underwriter</option>
              <option value="claims_officer">Claims Officer</option>
              <option value="finance_officer">Finance Officer</option>
            </select>
          </div>
          
          <button type="submit" className="w-full bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 transition">
            Register
          </button>
        </form>
        
        <p className="mt-4 text-center text-sm text-gray-600">
          Already have an account? <a href="/" className="text-blue-600 hover:underline">Login here</a>
        </p>
      </div>
    </div>
  );
}