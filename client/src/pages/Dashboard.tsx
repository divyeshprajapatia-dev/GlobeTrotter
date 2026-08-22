import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, ArrowUpDown, Layers, Plus, MapPin, Calendar } from 'lucide-react';

interface Trip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
}

const REGIONAL_SELECTIONS = [
  { id: '1', name: 'Kyoto, Japan', img: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=400&q=80' },
  { id: '2', name: 'Santorini, Greece', img: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=400&q=80' },
  { id: '3', name: 'Swiss Alps', img: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=400&q=80' },
  { id: '4', name: 'Bali, Indonesia', img: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=400&q=80' },
  { id: '5', name: 'Paris, France', img: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=400&q=80' }
];

export default function Dashboard() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/trips', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTrips(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredTrips = trips.filter(trip =>
    trip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    trip.destination.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      {/* Top Navigation */}
      <header className="border-b border-slate-800 bg-slate-900/80 px-8 py-4 flex items-center justify-between sticky top-0 z-40 backdrop-blur">
        <h1 className="text-2xl font-black tracking-tight text-white">GlobalTrotter</h1>
        <div className="w-10 h-10 bg-slate-700 rounded-full border border-slate-500 flex items-center justify-center font-bold text-slate-200 uppercase">
          {user.username ? user.username[0] : 'U'}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-6 space-y-8">
        {/* Banner Image Hero */}
        <div className="relative h-64 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl flex items-center justify-center bg-slate-900">
          <img
            src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80"
            alt="Banner"
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />
          <div className="relative z-10 text-center space-y-2">
            <h2 className="text-4xl font-extrabold text-white">Explore the World Your Way</h2>
            <p className="text-slate-300">Plan, organize, and experience seamless travel itineraries</p>
          </div>
        </div>

        {/* Search Bar + Actions */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search bar ......"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-11 pr-4 text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 text-sm font-medium">
              <Layers className="w-4 h-4 text-slate-400" /> Group by
            </button>
            <button className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 text-sm font-medium">
              <Filter className="w-4 h-4 text-slate-400" /> Filter
            </button>
            <button className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 text-sm font-medium">
              <ArrowUpDown className="w-4 h-4 text-slate-400" /> Sort by...
            </button>
          </div>
        </div>

        {/* Top Regional Selections */}
        <div>
          <h3 className="text-xl font-bold mb-4 text-white">Top Regional Selections</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {REGIONAL_SELECTIONS.map((item) => (
              <div key={item.id} className="group cursor-pointer rounded-xl overflow-hidden border border-slate-800 bg-slate-900 hover:border-blue-500/50 transition">
                <div className="h-28 overflow-hidden">
                  <img src={item.img} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition duration-300" />
                </div>
                <p className="p-3 text-center text-sm font-semibold text-slate-200">{item.name}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Previous Trips Section */}
        <div>
          <h3 className="text-xl font-bold mb-4 text-white">Previous Trips</h3>
          {filteredTrips.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
              No trips found. Click "+ Plan a trip" to get started!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filteredTrips.map((trip) => (
                <div
                  key={trip.id}
                  onClick={() => navigate(`/trip/${trip.id}`)}
                  className="cursor-pointer bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition"
                >
                  <h4 className="text-xl font-bold text-white mb-2">{trip.title}</h4>
                  <div className="flex items-center text-slate-400 text-sm mb-2">
                    <MapPin className="w-4 h-4 mr-1.5 text-blue-400" />
                    {trip.destination}
                  </div>
                  {trip.startDate && (
                    <div className="flex items-center text-slate-400 text-sm">
                      <Calendar className="w-4 h-4 mr-1.5 text-blue-400" />
                      {new Date(trip.startDate).toLocaleDateString()} - {trip.endDate ? new Date(trip.endDate).toLocaleDateString() : 'TBD'}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Floating "+ Plan a trip" Button */}
      <button
        onClick={() => navigate('/create-trip')}
        className="fixed bottom-8 right-8 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3.5 rounded-2xl shadow-2xl transition hover:scale-105 z-50 border border-blue-400/30"
      >
        <Plus className="w-6 h-6" />
        <span className="text-lg">Plan a trip</span>
      </button>
    </div>
  );
}