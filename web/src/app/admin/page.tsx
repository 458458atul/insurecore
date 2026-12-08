'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function AdminDashboard() {
  const [claims, setClaims] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('claims');
  
  const [productData, setProductData] = useState({ name: '', description: '', base_premium: 5000 });
  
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
    
    const productsRes = await axios.get(`${API_URL}/api/products`);
    setProducts(productsRes.data.products);
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      await axios.post(`${API_URL}/api/admin/products`, productData, { headers: { Authorization: `Bearer ${token}` } });
      alert('Product added successfully!');
      setProductData({ name: '', description: '', base_premium: 5000 });
      fetchData(token!); 
    } catch (error) {
      alert('Error adding product');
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
          <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
          <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded">Logout</button>
        </div>
        
        <div className="flex space-x-4 mb-6">
          <button onClick={() => setActiveTab('claims')} className={`px-4 py-2 rounded ${activeTab === 'claims' ? 'bg-blue-600 text-white' : 'bg-white text-black'}`}>All Claims</button>
          <button onClick={() => setActiveTab('policies')} className={`px-4 py-2 rounded ${activeTab === 'policies' ? 'bg-blue-600 text-white' : 'bg-white text-black'}`}>All Policies</button>
          <button onClick={() => setActiveTab('products')} className={`px-4 py-2 rounded ${activeTab === 'products' ? 'bg-blue-600 text-white' : 'bg-white text-black'}`}>Manage Products</button>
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
              <tbody>
                {claims.map((claim: any) => (
                  <tr key={claim.id}>
                    <td className="px-6 py-4 text-black">{claim.claim_number}</td>
                    <td className="px-6 py-4 text-black">{claim.user_email}</td>
                    <td className="px-6 py-4 text-black">₹{claim.claim_amount}</td>
                    <td className="px-6 py-4"><span className="px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">{claim.status}</span></td>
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
              <tbody>
                {policies.map((policy: any) => (
                  <tr key={policy.id}>
                    <td className="px-6 py-4 text-black">{policy.policy_number}</td>
                    <td className="px-6 py-4 text-black">{policy.user_email}</td>
                    <td className="px-6 py-4 text-black">₹{policy.premium_amount}</td>
                    <td className="px-6 py-4"><span className="px-2 py-1 rounded text-xs bg-green-100 text-green-800">{policy.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-bold mb-4 text-black">Add New Product</h2>
              <form onSubmit={handleCreateProduct} className="space-y-4">
                <input type="text" placeholder="Product Name" value={productData.name} onChange={(e) => setProductData({...productData, name: e.target.value})} className="w-full border p-2 rounded text-black" required />
                <input type="text" placeholder="Description" value={productData.description} onChange={(e) => setProductData({...productData, description: e.target.value})} className="w-full border p-2 rounded text-black" required />
                <input type="number" placeholder="Base Premium" value={productData.base_premium} onChange={(e) => setProductData({...productData, base_premium: Number(e.target.value)})} className="w-full border p-2 rounded text-black" required />
                <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">Add Product</button>
              </form>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-bold mb-4 text-black">Existing Products</h2>
              <ul className="space-y-2">
                {products.map((p: any) => (
                  <li key={p.id} className="border p-3 rounded flex justify-between">
                    <span className="text-black font-medium">{p.name}</span>
                    <span className="text-gray-600">₹{p.base_premium}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}