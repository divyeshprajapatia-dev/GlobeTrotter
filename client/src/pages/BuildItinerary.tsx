import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plus, Trash2, Save } from 'lucide-react';

interface Section {
  id: string;
  title: string;
  info: string;
  dateStart: string;
  dateEnd: string;
  budget: string;
}

export default function BuildItinerary() {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [sections, setSections] = useState<Section[]>([
    {
      id: '1',
      title: 'Section 1:',
      info: 'Flight details & accommodation check-in',
      dateStart: '',
      dateEnd: '',
      budget: '$0'
    }
  ]);

  useEffect(() => {
    if (tripId) {
      fetchTripData();
    }
  }, [tripId]);

  const fetchTripData = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`http://localhost:5000/api/trips/${tripId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.data.stops && res.data.stops.length > 0) {
        const loadedSections = res.data.stops.map((stop: any, idx: number) => ({
          id: stop.id,
          title: `Section ${idx + 1}: ${stop.cityName}`,
          info: stop.activities?.map((a: any) => a.name).join(', ') || '',
          dateStart: stop.startDate ? stop.startDate.split('T')[0] : '',
          dateEnd: stop.endDate ? stop.endDate.split('T')[0] : '',
          budget: `$${stop.sectionBudget || 0}`
        }));
        setSections(loadedSections);
      }
    } catch (err) {
      console.error('Error fetching itinerary sections:', err);
    }
  };

  const addSection = () => {
    const newId = Date.now().toString();
    setSections([...sections, {
      id: newId,
      title: `Section ${sections.length + 1}:`,
      info: '',
      dateStart: '',
      dateEnd: '',
      budget: ''
    }]);
  };

  const updateSection = (id: string, field: keyof Section, value: string) => {
    setSections(sections.map(sec => sec.id === id ? { ...sec, [field]: value } : sec));
  };

  const removeSection = (id: string) => {
    setSections(sections.filter(sec => sec.id !== id));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      // Sync sections back to stops
      await Promise.all(sections.map(sec => 
        axios.post(`http://localhost:5000/api/trips/${tripId}/stops`, {
          cityName: sec.title || 'Stop',
          country: 'Global',
          startDate: sec.dateStart ? new Date(sec.dateStart) : null,
          endDate: sec.dateEnd ? new Date(sec.dateEnd) : null,
          sectionBudget: parseFloat(sec.budget.replace(/[^0-9.]/g, '')) || 0.0
        }, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ));

      alert('Itinerary saved successfully!');
      navigate('/dashboard');
    } catch (err) {
      console.error('Error saving itinerary:', err);
      alert('Failed to save itinerary.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      <header className="border-b border-slate-800 bg-slate-900/80 px-4 md:px-8 py-4 flex items-center justify-between sticky top-0 z-40 backdrop-blur">
        <h1 className="text-xl md:text-2xl font-black tracking-tight text-white cursor-pointer" onClick={() => navigate('/dashboard')}>
          GlobalTrotter
        </h1>
        <button 
          onClick={handleSave} 
          disabled={loading}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-xl text-sm font-semibold transition disabled:opacity-50"
        >
          <Save className="w-4 h-4" /> {loading ? 'Saving...' : 'Save Itinerary'}
        </button>
      </header>

      <main className="max-w-4xl mx-auto px-4 md:px-6 py-8 space-y-6">
        <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-6">Build Itinerary Screen</h2>

        {sections.map((section, idx) => (
          <div key={section.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 md:p-6 space-y-4 relative group">
            <div className="flex justify-between items-center">
              <input
                type="text"
                className="bg-transparent text-lg md:text-xl font-bold text-white focus:outline-none focus:border-b border-blue-500 w-full mr-4"
                value={section.title || `Section ${idx + 1}:`}
                onChange={(e) => updateSection(section.id, 'title', e.target.value)}
              />
              {sections.length > 1 && (
                <button onClick={() => removeSection(section.id)} className="text-slate-500 hover:text-red-400 transition">
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </div>

            <textarea
              placeholder="All the necessary information about this section. This can be anything like travel section, hotel or any other activity"
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-blue-500 text-sm"
              value={section.info}
              onChange={(e) => updateSection(section.id, 'info', e.target.value)}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm">
                <span className="text-slate-400 mr-2 whitespace-nowrap">Date Range:</span>
                <input
                  type="date"
                  className="bg-transparent text-white focus:outline-none w-full"
                  value={section.dateStart}
                  onChange={(e) => updateSection(section.id, 'dateStart', e.target.value)}
                />
              </div>

              <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm">
                <span className="text-slate-400 mr-2 whitespace-nowrap">Budget:</span>
                <input
                  type="text"
                  placeholder="$0.00"
                  className="bg-transparent text-white focus:outline-none w-full"
                  value={section.budget}
                  onChange={(e) => updateSection(section.id, 'budget', e.target.value)}
                />
              </div>
            </div>
          </div>
        ))}

        <div className="flex justify-center pt-4">
          <button
            onClick={addSection}
            className="flex items-center gap-2 bg-slate-900 border border-slate-800 hover:border-slate-700 font-bold px-8 py-3.5 rounded-xl transition text-white shadow-lg"
          >
            <Plus className="w-5 h-5" />
            <span>Add another Section</span>
          </button>
        </div>
      </main>
    </div>
  );
}