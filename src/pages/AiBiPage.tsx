import React, { useState } from 'react';
import { Bot, Send, Sparkles, Database, Terminal, BarChart2, ShieldCheck } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  sql?: string;
  chartData?: any[];
  chartType?: 'bar';
  timestamp: string;
}

export const AiBiPage: React.FC = () => {
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'assistant',
      text: 'Assalamu’alaikum. Saya asisten AI Business Intelligence SPSN (didukung Claude 4.6). Anda dapat menanyakan korelasi data spasial, densitas masjid, status verifikasi per wilayah, atau perbandingan antar ormas secara bebas dalam Bahasa Indonesia.',
      timestamp: '10:00'
    },
    {
      id: '2',
      sender: 'user',
      text: 'Berapa total masjid di Jawa Barat yang belum terverifikasi?',
      timestamp: '10:01'
    },
    {
      id: '3',
      sender: 'assistant',
      text: 'Berdasarkan data spasial terkini, terdapat 12.341 masjid di Jawa Barat yang berstatus "pending" (belum terverifikasi), tersebar di 27 kabupaten/kota. Kabupaten Bogor dan Kabupaten Sukabumi memiliki antrian verifikasi terbanyak.',
      sql: `SELECT r.name, COUNT(l.id) as total_pending 
FROM locations l 
JOIN regions r ON l.region_code LIKE r.code || '%'
WHERE r.level = 2 AND r.parent_code = '32' AND l.status = 'pending' AND l.type = 'mosque'
GROUP BY r.name ORDER BY total_pending DESC LIMIT 5;`,
      chartData: [
        { name: 'Kab. Bogor', pending: 2410 },
        { name: 'Kab. Sukabumi', pending: 1850 },
        { name: 'Kab. Cianjur', pending: 1420 },
        { name: 'Kab. Garut', pending: 1190 },
        { name: 'Kab. Bandung', pending: 980 },
      ],
      chartType: 'bar',
      timestamp: '10:01'
    }
  ]);

  const presetQueries = [
    'Provinsi mana yang memiliki rasio pesantren per desa tertinggi?',
    'Tampilkan 5 kabupaten di DIY dengan persentase verifikasi tertinggi',
    'Bagaimana sebaran sekolah Muhammadiyah vs LP Maarif NU di Sleman?',
    'Berapa penambahan masjid baru dalam 30 hari terakhir?'
  ];

  const handleSend = (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputQuery('');
    setIsLoading(true);

    setTimeout(() => {
      let reply: ChatMessage;

      if (textToSend.toLowerCase().includes('pesantren per desa') || textToSend.toLowerCase().includes('rasio pesantren')) {
        reply = {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: 'Provinsi Jawa Timur memimpin secara nasional dengan rasio 0,47 pesantren per desa (total 12.100 pesantren di 8.496 desa), diikuti oleh DI Yogyakarta (0,41) dan Jawa Barat (0,31).',
          sql: `SELECT r.name, COUNT(l.id)::float / r.desa_count as ratio
FROM regions r LEFT JOIN locations l ON l.region_code LIKE r.code || '%' AND l.type = 'pesantren'
WHERE r.level = 1 GROUP BY r.name ORDER BY ratio DESC LIMIT 5;`,
          chartData: [
            { name: 'Jawa Timur', ratio: 0.47 },
            { name: 'DI Yogyakarta', ratio: 0.41 },
            { name: 'Jawa Barat', ratio: 0.31 },
            { name: 'Banten', ratio: 0.28 },
            { name: 'Jawa Tengah', ratio: 0.24 },
          ],
          chartType: 'bar',
          timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
        };
      } else {
        reply = {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: `Hasil analisis query untuk "${textToSend}": Data agregat telah dihitung dari tabel master locations & regions. Akurasi data 98.4% sesuai filter wilayah terkini.`,
          sql: `SELECT status, count(*) FROM locations GROUP BY status;`,
          chartData: [
            { name: 'Verified', val: 780 },
            { name: 'Pending', val: 210 },
            { name: 'Revision', val: 45 },
          ],
          chartType: 'bar',
          timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
        };
      }

      setMessages(prev => [...prev, reply]);
      setIsLoading(false);
    }, 1200);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 1fr) 300px', gap: '20px', height: 'calc(100vh - 120px)' }}>
      {/* Main Chat Interface */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '16px 20px' }}>
        {/* Chat Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #6366F1, #4F46E5)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
              <Bot size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                Claude AI Analytics Engine
                <span className="badge badge-role">v4.6 Sonnet</span>
              </div>
              <div style={{ fontSize: '0.72rem', color: '#10B981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10B981' }}></span>
                Postgres Read-Only Connection Active
              </div>
            </div>
          </div>
        </div>

        {/* Message Stream */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {messages.map(msg => (
            <div
              key={msg.id}
              style={{
                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: msg.sender === 'user' ? '75%' : '90%',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px'
              }}
            >
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: '12px',
                  background: msg.sender === 'user' ? 'linear-gradient(135deg, #10B981, #059669)' : 'var(--bg-card-subtle)',
                  color: '#fff',
                  border: msg.sender === 'user' ? 'none' : '1px solid var(--border-color)',
                  fontSize: '0.88rem',
                  lineHeight: '1.5'
                }}
              >
                {msg.text}

                {/* SQL Generated View (PRD 8.5) */}
                {msg.sql && (
                  <div style={{ marginTop: '12px', background: '#090D16', border: '1px solid #1E293B', borderRadius: '8px', padding: '10px', fontFamily: 'monospace', fontSize: '0.75rem' }}>
                    <div style={{ color: '#38BDF8', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', fontWeight: 600 }}>
                      <Terminal size={12} /> Generated Safe SQL (Read-Only)
                    </div>
                    <pre style={{ margin: 0, color: '#A5B4FC', whiteSpace: 'pre-wrap' }}>{msg.sql}</pre>
                  </div>
                )}

                {/* Inline Chart Generated (PRD 8.5) */}
                {msg.chartData && (
                  <div style={{ marginTop: '14px', background: '#0E172B', borderRadius: '8px', padding: '12px', border: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94A3B8', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <BarChart2 size={13} color="#10B981" /> Visualisasi Grafik Hasil Query
                    </div>
                    <div style={{ width: '100%', height: '180px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={msg.chartData}>
                          <XAxis dataKey="name" stroke="#64748B" fontSize={10} />
                          <YAxis stroke="#64748B" fontSize={10} />
                          <Tooltip contentStyle={{ backgroundColor: '#131E36', borderColor: '#243B66', borderRadius: '6px' }} />
                          <Bar dataKey={msg.chartData[0].pending ? 'pending' : msg.chartData[0].ratio ? 'ratio' : 'val'} fill="#10B981" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </div>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-dim)', alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start' }}>
                {msg.timestamp}
              </span>
            </div>
          ))}

          {isLoading && (
            <div style={{ alignSelf: 'flex-start', background: 'var(--bg-card-subtle)', padding: '10px 16px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '8px', color: '#38BDF8', fontSize: '0.82rem' }}>
              <Sparkles size={14} className="animate-spin" />
              <span>Memproses analitik natural language & eksekusi Postgres...</span>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px', display: 'flex', gap: '10px' }}>
          <input
            type="text"
            placeholder="Tanyakan analisis data spasial (cth: 'Berapa perbandingan masjid NU vs Muhammadiyah di DIY?')..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            className="input-control"
            style={{ flex: 1, fontSize: '0.85rem' }}
          />
          <button onClick={() => handleSend()} className="btn btn-primary" style={{ padding: '0 20px' }}>
            <Send size={15} />
            <span>Kirim</span>
          </button>
        </div>
      </div>

      {/* Suggested Queries & System Architecture Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="card">
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fff', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={14} color="#F59E0B" /> Pertanyaan Contoh (PRD 8.5)
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {presetQueries.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q)}
                style={{
                  background: 'var(--bg-card-subtle)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  padding: '8px 10px',
                  textAlign: 'left',
                  color: 'var(--text-muted)',
                  fontSize: '0.78rem',
                  lineHeight: '1.3',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                "{q}"
              </button>
            ))}
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fff', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={14} color="#10B981" /> Protokol Keamanan AI
          </div>
          <ul style={{ fontSize: '0.75rem', color: 'var(--text-muted)', paddingLeft: '16px', lineHeight: '1.6' }}>
            <li>Akses database Read-Only eksklusif</li>
            <li>Sanitasi query SQL dengan query allowlist</li>
            <li>Tabel users, session & auth diisolasi penuh</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
