import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Plus, Check } from 'lucide-react';

const SUGGESTIONS = [
  { id: '1', name: 'Kyoto Bamboo Forest Walk', category: 'Activity', img: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=400&q=80' },
  { id: '2', name: 'Traditional Tea Ceremony', category: 'Culture', img: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=400&q=80' },
  { id: '3', name: 'Ryokan Stay with Onsen', category: 'Hotel', img: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=400&q=80' },
  { id: '4', name: 'Fushimi Inari Shrine Tour', category: 'Sightseeing', img: 'https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?auto=format&fit=crop&w=400&q=80' },
  { id: '5', name: 'Local Ramen & Street Food', category: 'Food', img: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=400&q=80' },
  { id: '6', name: 'Bullet Train Pass (Shinkansen)', category: 'Travel', img: 'https://images.unsplash.com/photo-1532105956626-9569c03602f6?auto=format&fit=crop&w=400&q=80' }
];

export default function CreateTrip() {
  const [formData, setFormData] = useState({
    title: '', destination: '', startDate: '', endDate: ''
  });
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const navigate = useNavigate();

  const toggleActivity = (id: string) => {
    setSelectedActivities(prev =>
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:5000/api/trips', {
        title: formData.title || `Trip to ${formData.destination}`,
        destination: formData.destination,
        startDate: formData.startDate,
        endDate: formData.endDate
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Navigate to Itinerary Builder (Screen 5) with trip ID
      navigate(`/trip/${res.data.id}`);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      <header className="border-b border-slate-800 bg-slate-900/80 px-8 py-4 flex items-center justify-between sticky top-0 z-40 backdrop-blur">
        <h1 className="text-2xl font-black tracking-tight text-white cursor-pointer" onClick={() => navigate('/dashboard')}>GlobalTrotter</h1>
        <div className="w-10 h-10 bg-slate-700 rounded-full border border-slate-500 flex items-center justify-center font-bold text-slate-200">U</div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <h2 className="text-2xl font-bold text-white border-b border-slate-800 pb-4">Plan a new trip</h2>

          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Trip Name</label>
              <input
                type="text"
                placeholder="e.g. Summer Vacation in Japan"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Select a Place :</label>
              <input
                type="text"
                placeholder="Destination City/Country"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
                value={formData.destination}
                onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Start Date:</label>
                <input
                  type="date"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">End Date:</label>
                <input
                  type="date"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 font-bold py-3 rounded-xl transition mt-4"
            >
              Continue to Build Itinerary
            </button>
          </form>
        </div>

        {/* Suggestion Section */}
        <div>
          <h3 className="text-xl font-bold mb-4 text-white">Suggestion for Places to Visit/Activities to perform</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SUGGESTIONS.map((item) => {
              const isSelected = selectedActivities.includes(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => toggleActivity(item.id)}
                  className={`cursor-pointer bg-slate-900 border rounded-2xl overflow-hidden transition relative ${isSelected ? 'border-blue-500 ring-2 ring-blue-500/50' : 'border-slate-800 hover:border-slate-700'}`}
                >
                  <div className="h-36 overflow-hidden relative">
                    <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                    {isSelected && (
                      <div className="absolute top-2 right-2 bg-blue-600 text-white p-1 rounded-full">
                        <Check className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <span className="text-xs uppercase font-semibold text-blue-400 tracking-wider">{item.category}</span>
                    <h4 className="text-base font-bold text-white mt-1">{item.name}</h4>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}