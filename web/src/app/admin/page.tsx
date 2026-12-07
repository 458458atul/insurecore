'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function AdminDashboard() {
  const [claims, setClaims] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [activeTab, setActiveTab] = useState('claims');
  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token || localStorage.getItem('role') !== 'admin') router.push('/');
    else fetchData(token);
  }, [router]);

  const fetchData = async (token: string) => {
    const headers = { Authorization: `Bearer ${token}` };
    const claimsRes = await axios.get(`${API_URL}/api/admin/claims`, { headers });
    setClaims(claimsRes.data.claims);
    const policiesRes = await axios.get(`${API_URL}/api/admin/policies`, { headers });
    setPolicies(policiesRes.data.policies);
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
          <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded">Logout</button>
        </div>
        
        <div className="flex space-x-4 mb-6">
          <button onClick={() => setActiveTab('claims')} className={`px-4 py-2 rounded ${activeTab === 'claims' ? 'bg-blue-600 text-white' : 'bg-white text-black'}`}>All Claims</button>
          <button onClick={() => setActiveTab('policies')} className={`px-4 py-2 rounded ${activeTab === 'policies' ? 'bg-blue-600 text-white' : 'bg-white text-black'}`}>All Policies</button>
        </div>

        {activeTab === 'claims' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200 text-black">
              <thead className="bg-gray-50 text-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase">Claim No</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {claims.map((claim: any) => (
                  <tr key={claim.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-black">{claim.claim_number}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-black">{claim.user_email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-black">₹{claim.claim_amount}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">{claim.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'policies' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200 text-black">
              <thead className="bg-gray-50 text-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase">Policy No</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase">Premium</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {policies.map((policy: any) => (
                  <tr key={policy.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-black">{policy.policy_number}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-black">{policy.user_email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-black">₹{policy.premium_amount}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 rounded text-xs bg-green-100 text-green-800">{policy.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}