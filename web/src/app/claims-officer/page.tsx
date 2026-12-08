'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function ClaimsOfficerDashboard() {
  const [claims, setClaims] = useState([]);
  const [amounts, setAmounts] = useState<any>({}); // Approved amount store karne ke liye
  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token || localStorage.getItem('role') !== 'claims_officer') router.push('/');
    else fetchClaims(token);
  }, [router]);

  const fetchClaims = async (token: string) => {
    // Admin API ka use karke saari claims fetch karenge
    const res = await axios.get(`${API_URL}/api/admin/claims`, { headers: { Authorization: `Bearer ${token}` } });
    // Sirf 'submitted' claims filter karenge
    const submittedClaims = res.data.claims.filter((c: any) => c.status === 'submitted');
    setClaims(submittedClaims);
  };

  const handleAction = async (id: string, status: string) => {
    const token = localStorage.getItem('token');
    try {
      await axios.put(`${API_URL}/api/claims/${id}/status`, 
        { status, approved_amount: status === 'approved' ? amounts[id] || 1000 : null }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`Claim ${status} successfully!`);
      fetchClaims(token!);
    } catch (error) {
      alert('Error updating claim');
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
          <h1 className="text-3xl font-bold text-gray-800">Claims Officer Dashboard</h1>
          <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded">Logout</button>
        </div>
        
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200 text-black">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase">Claim No</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase">User Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase">Claim Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase">Approved Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {claims.map((c: any) => (
                <tr key={c.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-black font-medium">{c.claim_number}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-black">{c.user_email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-black">₹{c.claim_amount}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input 
                      type="number" 
                      placeholder="Amount" 
                      className="border border-gray-300 p-1 rounded w-24 text-black"
                      onChange={(e) => setAmounts({...amounts, [c.id]: e.target.value})}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap space-x-2">
                    <button onClick={() => handleAction(c.id, 'approved')} className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600">Approve</button>
                    <button onClick={() => handleAction(c.id, 'rejected')} className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600">Reject</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {claims.length === 0 && <p className="p-4 text-center text-gray-500">No submitted claims to review.</p>}
        </div>
      </div>
    </div>
  );
}