import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, ArrowUpDown, Layers, Plus, MapPin, Calendar, X } from 'lucide-react';

interface Trip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  status?: string;
  totalBudget?: number;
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
  const [sortBy, setSortBy] = useState<'date' | 'title'>('date');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [showSortMenu, setShowSortMenu] = useState(false);
  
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
      console.error('Failed to fetch trips:', err);
    }
  };

  // Search, Filter, and Sort Processing
  const processedTrips = trips
    .filter(trip => {
      const matchesSearch = 
        trip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (trip.destination && trip.destination.toLowerCase().includes(searchQuery.toLowerCase()));
      
      if (selectedFilter === 'all') return matchesSearch;
      return matchesSearch && trip.status?.toLowerCase() === selectedFilter.toLowerCase();
    })
    .sort((a, b) => {
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return new Date(b.startDate || 0).getTime() - new Date(a.startDate || 0).getTime();
    });

  const handleRegionClick = (destinationName: string) => {
    navigate('/create-trip', { state: { presetDestination: destinationName } });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      {/* Top Navigation */}
      <header className="border-b border-slate-800 bg-slate-900/80 px-4 md:px-8 py-4 flex items-center justify-between sticky top-0 z-40 backdrop-blur">
        <h1 className="text-xl md:text-2xl font-black tracking-tight text-white cursor-pointer" onClick={() => navigate('/dashboard')}>
          GlobalTrotter
        </h1>
        <div className="w-10 h-10 bg-slate-700 rounded-full border border-slate-500 flex items-center justify-center font-bold text-slate-200 uppercase">
          {user.username ? user.username[0] : 'U'}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-6 py-6 space-y-8">
        {/* Banner Image Hero */}
        <div className="relative h-48 md:h-64 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl flex items-center justify-center bg-slate-900">
          <img
            src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80"
            alt="Banner"
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />
          <div className="relative z-10 text-center px-4 space-y-2">
            <h2 className="text-2xl md:text-4xl font-extrabold text-white">Explore the World Your Way</h2>
            <p className="text-sm md:text-base text-slate-300">Plan, organize, and experience seamless travel itineraries</p>
          </div>
        </div>

        {/* Search Bar + Actions */}
        <div className="flex flex-col md:flex-row gap-3 relative">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search trips by destination or title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-11 pr-10 text-white focus:outline-none focus:border-blue-500"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-3 text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {/* Filter Toggle */}
            <div className="relative">
              <button 
                onClick={() => { setShowFilterMenu(!showFilterMenu); setShowSortMenu(false); }}
                className={`flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 border rounded-xl hover:bg-slate-800 text-sm font-medium ${selectedFilter !== 'all' ? 'border-blue-500 text-blue-400' : 'border-slate-800 text-slate-200'}`}
              >
                <Filter className="w-4 h-4" /> Filter {selectedFilter !== 'all' && `(${selectedFilter})`}
              </button>
              {showFilterMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-800 rounded-xl shadow-xl z-50 p-2 space-y-1">
                  {['all', 'upcoming', 'ongoing', 'completed'].map(status => (
                    <button
                      key={status}
                      onClick={() => { setSelectedFilter(status); setShowFilterMenu(false); }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm capitalize ${selectedFilter === status ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 text-slate-300'}`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Sort Toggle */}
            <div className="relative">
              <button 
                onClick={() => { setShowSortMenu(!showSortMenu); setShowFilterMenu(false); }}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 text-sm font-medium text-slate-200"
              >
                <ArrowUpDown className="w-4 h-4" /> Sort by: {sortBy === 'date' ? 'Date' : 'Title'}
              </button>
              {showSortMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-800 rounded-xl shadow-xl z-50 p-2 space-y-1">
                  <button
                    onClick={() => { setSortBy('date'); setShowSortMenu(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm ${sortBy === 'date' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 text-slate-300'}`}
                  >
                    Start Date
                  </button>
                  <button
                    onClick={() => { setSortBy('title'); setShowSortMenu(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm ${sortBy === 'title' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 text-slate-300'}`}
                  >
                    Trip Title
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Top Regional Selections */}
        <div>
          <h3 className="text-xl font-bold mb-4 text-white">Top Regional Selections</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {REGIONAL_SELECTIONS.map((item) => (
              <div 
                key={item.id} 
                onClick={() => handleRegionClick(item.name)}
                className="group cursor-pointer rounded-xl overflow-hidden border border-slate-800 bg-slate-900 hover:border-blue-500 transition"
              >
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
          <h3 className="text-xl font-bold mb-4 text-white">Your Trips</h3>
          {processedTrips.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
              {searchQuery ? 'No trips match your search query.' : 'No trips found. Click "+ Plan a trip" to get started!'}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {processedTrips.map((trip) => (
                <div
                  key={trip.id}
                  onClick={() => navigate(`/trip/${trip.id}`)}
                  className="cursor-pointer bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition space-y-3"
                >
                  <h4 className="text-xl font-bold text-white">{trip.title}</h4>
                  <div className="flex items-center text-slate-400 text-sm">
                    <MapPin className="w-4 h-4 mr-1.5 text-blue-400 flex-shrink-0" />
                    <span>{trip.destination || 'Unspecified'}</span>
                  </div>
                  {trip.startDate && (
                    <div className="flex items-center text-slate-400 text-sm">
                      <Calendar className="w-4 h-4 mr-1.5 text-blue-400 flex-shrink-0" />
                      <span>
                        {new Date(trip.startDate).toLocaleDateString()} - {trip.endDate ? new Date(trip.endDate).toLocaleDateString() : 'TBD'}
                      </span>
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