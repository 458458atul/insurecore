'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function AdminDashboard() {
  const [claims, setClaims] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [activeTab, setActiveTab] = useState('claims');
  const router = useRouter();

  // Backend URL 
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    
    if (!token || role !== 'admin') {
      router.push('/'); 
    } else {
      fetchData(token);
    }
  }, [router]);

  const fetchData = async (token: string) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      const claimsRes = await axios.get(`${API_URL}/api/admin/claims`, { headers });
      setClaims(claimsRes.data.claims);

      const policiesRes = await axios.get(`${API_URL}/api/admin/policies`, { headers });
      setPolicies(policiesRes.data.policies);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Admin Control Panel</h1>
        
        <div className="flex space-x-4 mb-6">
          <button onClick={() => setActiveTab('claims')} className={`px-4 py-2 rounded ${activeTab === 'claims' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}>All Claims</button>
          <button onClick={() => setActiveTab('policies')} className={`px-4 py-2 rounded ${activeTab === 'policies' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}>All Policies</button>
        </div>

        {activeTab === 'claims' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Claim No</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {claims.map((claim: any) => (
                  <tr key={claim.id}>
                    <td className="px-6 py-4 whitespace-nowrap">{claim.claim_number}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{claim.user_email}</td>
                    <td className="px-6 py-4 whitespace-nowrap">₹{claim.claim_amount}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${claim.status === 'settled' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {claim.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'policies' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Policy No</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Premium</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {policies.map((policy: any) => (
                  <tr key={policy.id}>
                    <td className="px-6 py-4 whitespace-nowrap">{policy.policy_number}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{policy.user_email}</td>
                    <td className="px-6 py-4 whitespace-nowrap">₹{policy.premium_amount}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 rounded text-xs font-semibold bg-green-100 text-green-800">
                        {policy.status}
                      </span>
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