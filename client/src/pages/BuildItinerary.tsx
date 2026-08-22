import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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

  const [sections, setSections] = useState<Section[]>([
    {
      id: '1',
      title: 'Section 1:',
      info: 'Flight from JFK to Tokyo Haneda + Hotel Check-in at Shibuya Stream Hotel',
      dateStart: '2026-09-01',
      dateEnd: '2026-09-02',
      budget: '$1,200'
    },
    {
      id: '2',
      title: 'Section 2:',
      info: 'Day trip to Kyoto - Fushimi Inari, Arashiyama Bamboo Grove & Ryokan Dinner',
      dateStart: '2026-09-03',
      dateEnd: '2026-09-05',
      budget: '$650'
    }
  ]);

  const addSection = () => {
    const newId = (sections.length + 1).toString();
    setSections([...sections, {
      id: newId,
      title: `Section ${newId}:`,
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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      <header className="border-b border-slate-800 bg-slate-900/80 px-8 py-4 flex items-center justify-between sticky top-0 z-40 backdrop-blur">
        <h1 className="text-2xl font-black tracking-tight text-white cursor-pointer" onClick={() => navigate('/dashboard')}>GlobalTrotter</h1>
        <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-xl text-sm font-semibold transition">
          <Save className="w-4 h-4" /> Save Itinerary
        </button>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        <h2 className="text-3xl font-extrabold text-white mb-6">Build Itinerary Screen</h2>

        {sections.map((section, idx) => (
          <div key={section.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 relative group">
            <div className="flex justify-between items-center">
              <input
                type="text"
                className="bg-transparent text-xl font-bold text-white focus:outline-none focus:border-b border-blue-500"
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
                  type="text"
                  placeholder="xxx to yyy"
                  className="bg-transparent text-white focus:outline-none w-full"
                  value={section.dateStart}
                  onChange={(e) => updateSection(section.id, 'dateStart', e.target.value)}
                />
              </div>

              <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm">
                <span className="text-slate-400 mr-2 whitespace-nowrap">Budget of this section:</span>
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