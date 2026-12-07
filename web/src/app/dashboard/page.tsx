'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function Dashboard() {
  const [role, setRole] = useState('');
  const [token, setToken] = useState('');
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const userRole = localStorage.getItem('role');
    
    if (!savedToken) {
      router.push('/');
    } else {
      setToken(savedToken);
      setRole(userRole || '');
      fetchClaims(savedToken);
    }
  }, [router]);

  const fetchClaims = async (authToken: string) => {
    try {
      // Hum backend se user ke claims mangwa rahe hain
      // (Note: Backend mein yeh API abhi nahi hai, hum ise agle step mein banayenge)
      const res = await axios.get('http://localhost:5000/api/claims/my', {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      setClaims(res.data.claims);
    } catch (error) {
      console.error("Error fetching claims", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">InsureCore Dashboard</h1>
          <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">
            Logout
          </button>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Welcome!</h2>
          <p className="text-gray-600">You are logged in as: <strong className="text-blue-600">{role}</strong></p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">My Claims</h2>
          {loading ? (
            <p className="text-gray-500">Loading claims...</p>
          ) : claims.length === 0 ? (
            <p className="text-gray-500">No claims found.</p>
          ) : (
            <div className="space-y-4">
              {claims.map((claim: any) => (
                <div key={claim.id} className="border p-4 rounded-lg flex justify-between items-center">
                  <div>
                    <p className="font-bold text-gray-800">{claim.claim_number}</p>
                    <p className="text-sm text-gray-500">Amount: ₹{claim.claim_amount}</p>
                  </div>
                  <span className={`px-3 py-1 rounded text-sm font-semibold 
                    ${claim.status === 'approved' ? 'bg-green-100 text-green-700' : 
                      claim.status === 'rejected' ? 'bg-red-100 text-red-700' : 
                      'bg-blue-100 text-blue-700'}`}>
                    {claim.status.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}