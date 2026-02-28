import React, { useEffect, useState } from 'react';
import { Terminal, Cpu, HardDrive, Activity, Shield, Code, RefreshCcw, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuthStore } from '../store';
import { cn } from '../lib/utils';
import { io } from 'socket.io-client';

export const DeveloperDashboard = () => {
  const { token } = useAuthStore();
  const [logs, setLogs] = useState<any[]>([]);
  const [systemStats, setSystemStats] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('logs');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) return;

    const fetchData = async () => {
      try {
        const [logsRes, statsRes] = await Promise.all([
          fetch('/api/developer/logs', { headers: { Authorization: `Bearer ${token}` } }),
          fetch('/api/developer/system-stats', { headers: { Authorization: `Bearer ${token}` } })
        ]);
        setLogs(await logsRes.json());
        setSystemStats(await statsRes.json());
      } catch (err) {
        console.error('Failed to fetch developer data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();

    const socket = io();
    socket.on('stats-updated', () => {
      // Refresh system stats if needed, or just show activity
      console.log('System stats updated via socket');
    });

    return () => {
      socket.disconnect();
    };
  }, [token]);

  if (isLoading) return <div className="p-20 text-center">Loading Developer Console...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row gap-12">
        <aside className="w-full md:w-64 space-y-2">
          <div className="p-6 bg-indigo-900 rounded-3xl text-white mb-8">
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-4 h-4 text-indigo-400" />
              <p className="text-xs font-bold uppercase tracking-widest opacity-70">Developer Console</p>
            </div>
            <h2 className="text-xl font-bold">System Access</h2>
          </div>
          <nav className="space-y-1">
            {[
              { id: 'logs', icon: Terminal, label: 'System Logs' },
              { id: 'performance', icon: Activity, label: 'Performance' },
              { id: 'database', icon: HardDrive, label: 'Database' },
              { id: 'api', icon: Code, label: 'API Explorer' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-6 py-4 rounded-2xl transition-all font-bold",
                  activeTab === tab.id ? "bg-indigo-600 text-white" : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                <tab.icon className="w-5 h-5" /> {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 space-y-8">
          {activeTab === 'logs' && (
            <section className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">System Logs</h2>
                <button className="p-2 text-gray-400 hover:text-indigo-600 transition-colors">
                  <RefreshCcw className="w-5 h-5" />
                </button>
              </div>
              <div className="bg-gray-900 rounded-3xl overflow-hidden shadow-xl border border-gray-800">
                <div className="p-4 bg-gray-800/50 border-b border-gray-800 flex items-center justify-between">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-amber-500" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                  </div>
                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">bash — 80x24</span>
                </div>
                <div className="p-6 font-mono text-sm space-y-2 max-h-[500px] overflow-y-auto">
                  {logs.map((log) => (
                    <div key={log.id} className="flex gap-4">
                      <span className="text-gray-600">[{log.timestamp.split('T')[1].split('.')[0]}]</span>
                      <span className={cn(
                        "font-bold",
                        log.level === 'INFO' ? "text-blue-400" :
                        log.level === 'WARN' ? "text-amber-400" : "text-purple-400"
                      )}>{log.level}</span>
                      <span className="text-gray-300">{log.message}</span>
                    </div>
                  ))}
                  <div className="flex gap-2 text-green-400">
                    <span>$</span>
                    <span className="animate-pulse">_</span>
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'performance' && systemStats && (
            <section className="space-y-8">
              <h2 className="text-2xl font-bold text-gray-900">Performance Monitor</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-center mb-6">
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">CPU Usage</p>
                    <Activity className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div className="flex items-end gap-4">
                    <h3 className="text-5xl font-extrabold text-gray-900">{systemStats.cpu}%</h3>
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden mb-2">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${systemStats.cpu}%` }}
                        className="h-full bg-indigo-600"
                      />
                    </div>
                  </div>
                </div>
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-center mb-6">
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Memory Usage</p>
                    <Cpu className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div className="flex items-end gap-4">
                    <h3 className="text-5xl font-extrabold text-gray-900">{systemStats.memory}%</h3>
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden mb-2">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${systemStats.memory}%` }}
                        className="h-full bg-indigo-600"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h4 className="font-bold text-gray-900 mb-4">System Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="p-4 bg-gray-50 rounded-2xl">
                    <p className="text-gray-400 mb-1">Node Version</p>
                    <p className="font-bold text-gray-900">{systemStats.nodeVersion}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-2xl">
                    <p className="text-gray-400 mb-1">Uptime</p>
                    <p className="font-bold text-gray-900">{Math.floor(systemStats.uptime / 3600)}h {Math.floor((systemStats.uptime % 3600) / 60)}m</p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {(activeTab === 'database' || activeTab === 'api') && (
            <div className="bg-white p-20 rounded-[3rem] border border-gray-100 shadow-sm text-center">
              <Code className="w-12 h-12 text-gray-200 mx-auto mb-6" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Module Under Development</h3>
              <p className="text-gray-500">This feature is currently being implemented by the core team.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
