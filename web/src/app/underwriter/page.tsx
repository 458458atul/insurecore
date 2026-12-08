'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function UnderwriterDashboard() {
  const [policies, setPolicies] = useState([]);
  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token || localStorage.getItem('role') !== 'underwriter') router.push('/');
    else fetchPolicies(token);
  }, [router]);

  const fetchPolicies = async (token: string) => {
    const res = await axios.get(`${API_URL}/api/admin/policies`, { headers: { Authorization: `Bearer ${token}` } });
    setPolicies(res.data.policies);
  };

  const handleStatusChange = async (id: string, status: string) => {
    const token = localStorage.getItem('token');
    try {
      await axios.put(`${API_URL}/api/policies/${id}/status`, { status }, { headers: { Authorization: `Bearer ${token}` } });
      fetchPolicies(token!);
    } catch (error) {
      alert('Error updating policy status');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Underwriter Dashboard (Policy Approvals)</h1>
          <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded">Logout</button>
        </div>
        
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200 text-black">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase">Policy No</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase">User Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase">Premium</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {policies.map((p: any) => (
                <tr key={p.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-black font-medium">{p.policy_number}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-black">{p.user_email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-black">₹{p.premium_amount}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${p.status === 'active' ? 'bg-green-100 text-green-800' : p.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                      {p.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap space-x-2">
                    {p.status === 'pending' && (
                      <>
                        <button onClick={() => handleStatusChange(p.id, 'active')} className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600">Approve</button>
                        <button onClick={() => handleStatusChange(p.id, 'rejected')} className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600">Reject</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}