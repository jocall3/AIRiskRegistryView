
import React, { useState, useEffect, useMemo } from 'react';
import { AIRisk, RiskMetrics, EntityId, AIRiskStatus, AIRiskCategory, AIRiskSeverity, AIRiskLikelihood, AIRiskImpact } from './types';
import { fetchRisks, getMetrics, deleteRisk, saveRisk, updateRisk } from './services/riskService';
import { SEVERITY_COLORS, STATUS_COLORS, DUMMY_STAKEHOLDERS } from './constants';
import { formatEnum } from './utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { LayoutGrid, ClipboardList, PlusCircle, Trash2, Edit3, ShieldAlert, CheckCircle2, ChevronRight, Search, SlidersHorizontal, BrainCircuit, X } from 'lucide-react';
import { suggestMitigations } from './services/geminiService';

const App: React.FC = () => {
    const [risks, setRisks] = useState<AIRisk[]>([]);
    const [metrics, setMetrics] = useState<RiskMetrics | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'dashboard' | 'registry'>('dashboard');
    const [isAdding, setIsAdding] = useState(false);
    const [selectedRisk, setSelectedRisk] = useState<AIRisk | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState<string>('All');

    const loadData = async () => {
        setIsLoading(true);
        const [rData, mData] = await Promise.all([fetchRisks(), getMetrics()]);
        setRisks(rData);
        setMetrics(mData);
        setIsLoading(false);
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredRisks = useMemo(() => {
        return risks.filter(r => {
            const matchesSearch = r.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                 r.description.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesCategory = filterCategory === 'All' || r.category === filterCategory;
            return matchesSearch && matchesCategory;
        });
    }, [risks, searchTerm, filterCategory]);

    const handleDelete = async (id: EntityId) => {
        if (confirm('Are you sure you want to delete this risk record?')) {
            await deleteRisk(id);
            loadData();
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen bg-slate-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                    <p className="mt-4 text-slate-600 font-medium italic">Scanning infrastructure for AI risks...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 text-white flex flex-col fixed h-full shadow-2xl z-10">
                <div className="p-6 border-b border-slate-800 flex items-center gap-3">
                    <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
                        <ShieldAlert size={20} className="text-white" />
                    </div>
                    <span className="font-bold text-xl tracking-tight">Sentinel</span>
                </div>
                
                <nav className="flex-1 p-4 space-y-2">
                    <button 
                        onClick={() => setActiveTab('dashboard')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${activeTab === 'dashboard' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                    >
                        <LayoutGrid size={20} />
                        <span className="font-medium">Dashboard</span>
                    </button>
                    <button 
                        onClick={() => setActiveTab('registry')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${activeTab === 'registry' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                    >
                        <ClipboardList size={20} />
                        <span className="font-medium">Registry</span>
                    </button>
                </nav>

                <div className="p-6 border-t border-slate-800">
                    <div className="bg-slate-800 rounded-xl p-4">
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">Registry Health</p>
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-sm text-slate-300">Coverage</span>
                            <span className="text-sm font-bold text-indigo-400">92%</span>
                        </div>
                        <div className="w-full bg-slate-700 rounded-full h-1.5 overflow-hidden">
                            <div className="bg-indigo-500 h-full rounded-full" style={{ width: '92%' }}></div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="ml-64 flex-1 p-8 overflow-auto">
                <header className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                            {activeTab === 'dashboard' ? 'Enterprise Risk Overview' : 'AI Risk Registry'}
                        </h1>
                        <p className="text-slate-500 mt-1">
                            {activeTab === 'dashboard' ? 'Visualizing AI safety metrics across the organization.' : 'Detailed catalog of identified AI-related vulnerabilities.'}
                        </p>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={() => setIsAdding(true)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-2"
                        >
                            <PlusCircle size={18} />
                            Log New Risk
                        </button>
                    </div>
                </header>

                {activeTab === 'dashboard' ? (
                    <Dashboard metrics={metrics} risks={risks} />
                ) : (
                    <Registry 
                        risks={filteredRisks} 
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                        filterCategory={filterCategory}
                        setFilterCategory={setFilterCategory}
                        onView={setSelectedRisk}
                        onDelete={handleDelete}
                    />
                )}
            </main>

            {/* Modals */}
            {isAdding && <RiskFormModal onClose={() => setIsAdding(false)} onSave={loadData} />}
            {selectedRisk && <RiskDetailsModal risk={selectedRisk} onClose={() => setSelectedRisk(null)} />}
        </div>
    );
};

const Dashboard: React.FC<{ metrics: RiskMetrics | null; risks: AIRisk[] }> = ({ metrics, risks }) => {
    if (!metrics) return null;

    const chartData = Object.entries(metrics.risksByCategory).map(([name, value]) => ({ name, value }));
    const severityData = Object.entries(metrics.risksBySeverity).map(([name, value]) => ({ name, value }));

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Total Identified', value: metrics.totalRisks, icon: ShieldAlert, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    { label: 'Active Risks', value: metrics.openRisks, icon: BrainCircuit, color: 'text-red-600', bg: 'bg-red-50' },
                    { label: 'In Remediation', value: metrics.mitigatedRisks, icon: ClipboardList, color: 'text-amber-600', bg: 'bg-amber-50' },
                    { label: 'Resolution Rate', value: `${((metrics.closedRisks / (metrics.totalRisks || 1)) * 100).toFixed(0)}%`, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                ].map((kpi, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start justify-between">
                        <div>
                            <p className="text-slate-500 text-sm font-semibold mb-1 uppercase tracking-wider">{kpi.label}</p>
                            <h3 className="text-3xl font-extrabold text-slate-900">{kpi.value}</h3>
                        </div>
                        <div className={`${kpi.bg} p-3 rounded-xl`}>
                            <kpi.icon className={kpi.color} size={24} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                    <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                        <SlidersHorizontal size={20} className="text-indigo-500" />
                        Risks by Category
                    </h3>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" width={100} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                                <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                    <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                        <ShieldAlert size={20} className="text-orange-500" />
                        Severity Distribution
                    </h3>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={severityData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                                <YAxis axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                                <Tooltip cursor={{ fill: '#f8fafc' }} />
                                <Bar dataKey="value" barSize={40} radius={[4, 4, 0, 0]}>
                                    {severityData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={
                                            entry.name === 'Catastrophic' ? '#ef4444' : 
                                            entry.name === 'Major' ? '#f97316' : 
                                            entry.name === 'Moderate' ? '#eab308' : '#6366f1'
                                        } />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Critical Risks Mini Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h3 className="font-bold text-slate-900">Highest Scoring Risks</h3>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Priority Queue</span>
                </div>
                <div className="divide-y divide-slate-100">
                    {risks.sort((a, b) => b.riskScore - a.riskScore).slice(0, 4).map(risk => (
                        <div key={risk.id} className="p-6 hover:bg-slate-50 transition-colors flex items-center justify-between">
                            <div className="flex gap-4 items-center">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${SEVERITY_COLORS[risk.severity]}`}>
                                    {risk.riskScore}
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900">{risk.title}</h4>
                                    <p className="text-sm text-slate-500">{risk.category} • {risk.affectedModels.join(', ')}</p>
                                </div>
                            </div>
                            <div className={`px-3 py-1 rounded-full text-xs font-bold ${STATUS_COLORS[risk.status]}`}>
                                {risk.status}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const Registry: React.FC<{ 
    risks: AIRisk[]; 
    searchTerm: string; 
    setSearchTerm: (s: string) => void;
    filterCategory: string;
    setFilterCategory: (c: string) => void;
    onView: (r: AIRisk) => void;
    onDelete: (id: EntityId) => void;
}> = ({ risks, searchTerm, setSearchTerm, filterCategory, setFilterCategory, onView, onDelete }) => {
    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex flex-col md:flex-row gap-4 justify-between items-center">
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search risks, models, or tags..." 
                            className="w-full pl-12 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-3">
                        <SlidersHorizontal size={18} className="text-slate-400" />
                        <select 
                            className="bg-transparent font-medium text-slate-600 focus:outline-none cursor-pointer"
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                        >
                            <option value="All">All Categories</option>
                            {Object.values(AIRiskCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-widest">
                                <th className="px-6 py-4">Title</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Severity</th>
                                <th className="px-6 py-4 text-center">Score</th>
                                <th className="px-6 py-4">Identified Date</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {risks.map(risk => (
                                <tr key={risk.id} className="hover:bg-indigo-50/30 transition-colors group cursor-pointer" onClick={() => onView(risk)}>
                                    <td className="px-6 py-5">
                                        <h4 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{risk.title}</h4>
                                        <p className="text-xs text-slate-500 font-medium truncate max-w-[200px]">{risk.description}</p>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${STATUS_COLORS[risk.status]}`}>
                                            {risk.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${SEVERITY_COLORS[risk.severity]}`}>
                                            {risk.severity}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5 text-center">
                                        <span className="font-mono font-bold text-slate-700">{risk.riskScore}</span>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className="text-sm text-slate-600 font-medium">{new Date(risk.identifiedDate).toLocaleDateString()}</span>
                                    </td>
                                    <td className="px-6 py-5 text-right" onClick={(e) => e.stopPropagation()}>
                                        <div className="flex items-center justify-end gap-2">
                                            <button 
                                                onClick={() => onView(risk)}
                                                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-100 rounded-lg transition-all"
                                                title="View Details"
                                            >
                                                <ChevronRight size={20} />
                                            </button>
                                            <button 
                                                onClick={() => onDelete(risk.id)}
                                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-100 rounded-lg transition-all"
                                                title="Delete"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {risks.length === 0 && (
                    <div className="p-20 text-center">
                        <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-dashed border-slate-200 text-slate-300">
                            <Search size={32} />
                        </div>
                        <h4 className="text-slate-900 font-bold text-lg">No risks found</h4>
                        <p className="text-slate-500">Adjust your search or filters to find what you're looking for.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const RiskDetailsModal: React.FC<{ risk: AIRisk; onClose: () => void }> = ({ risk, onClose }) => {
    const [suggestions, setSuggestions] = useState<any[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);

    const handleSuggest = async () => {
        setIsGenerating(true);
        const res = await suggestMitigations(risk);
        setSuggestions(res);
        setIsGenerating(false);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="p-8 border-b border-slate-100 flex justify-between items-start bg-slate-50/30">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase ${SEVERITY_COLORS[risk.severity]}`}>
                                {risk.severity}
                            </span>
                            <span className="text-slate-400 font-bold">•</span>
                            <span className="text-slate-500 font-bold text-xs uppercase tracking-widest">{risk.category}</span>
                        </div>
                        <h2 className="text-3xl font-extrabold text-slate-900">{risk.title}</h2>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-900 p-2 hover:bg-slate-100 rounded-full transition-all">
                        <X size={24} />
                    </button>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 divide-x divide-slate-100">
                    <div className="col-span-2 p-8 space-y-8 max-h-[70vh] overflow-auto">
                        <section>
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Risk Overview</h4>
                            <p className="text-slate-700 leading-relaxed font-medium bg-slate-50 p-6 rounded-2xl border border-slate-100">
                                {risk.description}
                            </p>
                        </section>

                        <section>
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Harm & Compliance</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <p className="text-xs text-slate-400 font-bold uppercase">Potential Harm</p>
                                    <p className="text-sm font-medium text-slate-800">{risk.potentialHarm}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-slate-400 font-bold uppercase">Affected Assets</p>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {risk.associatedAssets.map(a => <span key={a} className="px-2 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-bold">{a}</span>)}
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section>
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">AI-Suggested Mitigations</h4>
                                <button 
                                    onClick={handleSuggest}
                                    disabled={isGenerating}
                                    className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:text-indigo-800 disabled:opacity-50 transition-colors"
                                >
                                    <BrainCircuit size={14} className={isGenerating ? 'animate-pulse' : ''} />
                                    {isGenerating ? 'Analyzing...' : 'Refresh Suggestions'}
                                </button>
                            </div>
                            
                            {suggestions.length > 0 ? (
                                <div className="space-y-4">
                                    {suggestions.map((s, i) => (
                                        <div key={i} className="border border-indigo-100 bg-indigo-50/30 p-5 rounded-2xl">
                                            <div className="flex justify-between items-start mb-2">
                                                <h5 className="font-bold text-indigo-900">{s.title}</h5>
                                                <span className="text-[10px] font-bold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full uppercase tracking-tighter">{s.controlType}</span>
                                            </div>
                                            <p className="text-sm text-indigo-800/80 font-medium leading-relaxed">{s.description}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div 
                                    onClick={handleSuggest}
                                    className="border-2 border-dashed border-slate-200 p-10 rounded-2xl text-center cursor-pointer hover:border-indigo-300 hover:bg-indigo-50/20 group transition-all"
                                >
                                    <BrainCircuit size={32} className="mx-auto text-slate-300 mb-3 group-hover:text-indigo-500 transition-colors" />
                                    <p className="text-slate-400 font-bold text-sm">Tap to generate expert remediation strategies using Sentinel AI</p>
                                </div>
                            )}
                        </section>
                    </div>

                    <aside className="p-8 bg-slate-50/30 space-y-8">
                        <div className="space-y-4">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Metadata</h4>
                            
                            {[
                                { label: 'Risk Score', value: risk.riskScore, color: 'text-indigo-600' },
                                { label: 'Identified By', value: risk.identifiedBy, color: 'text-slate-900' },
                                { label: 'Risk Owner', value: DUMMY_STAKEHOLDERS.find(s => s.id === risk.ownerStakeholderId)?.name || 'Unknown', color: 'text-slate-900' },
                                { label: 'Identified Date', value: new Date(risk.identifiedDate).toLocaleDateString(), color: 'text-slate-900' },
                                { label: 'Next Review', value: risk.nextReviewDate ? new Date(risk.nextReviewDate).toLocaleDateString() : 'Unscheduled', color: 'text-slate-900' }
                            ].map((item, i) => (
                                <div key={i}>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{item.label}</p>
                                    <p className={`text-sm font-bold ${item.color}`}>{item.value}</p>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-4">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Affected Models</h4>
                            <div className="space-y-2">
                                {risk.affectedModels.map(m => (
                                    <div key={m} className="bg-white p-3 rounded-xl border border-slate-100 flex items-center gap-3 shadow-sm">
                                        <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                                        <span className="text-sm font-bold text-slate-700">{m}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="p-4 bg-indigo-600 rounded-2xl text-white shadow-xl shadow-indigo-600/20">
                            <p className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-1">Status Action</p>
                            <p className="font-bold text-sm mb-4 italic">“Model drift suspected in next evaluation cycle.”</p>
                            <button className="w-full bg-white/20 hover:bg-white/30 text-white font-bold py-2 rounded-xl transition-all text-sm border border-white/20">
                                Mark as Mitigated
                            </button>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
};

const RiskFormModal: React.FC<{ onClose: () => void; onSave: () => void }> = ({ onClose, onSave }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: AIRiskCategory.Technical,
        severity: AIRiskSeverity.Minor,
        likelihood: AIRiskLikelihood.Possible,
        impact: AIRiskImpact.Low,
        status: AIRiskStatus.Open,
        ownerStakeholderId: DUMMY_STAKEHOLDERS[0].id,
        identifiedBy: 'Manual Assessment',
        identifiedDate: new Date().toISOString().split('T')[0],
        affectedModels: '',
        potentialHarm: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await saveRisk({
            ...formData,
            affectedModels: formData.affectedModels.split(',').map(s => s.trim()).filter(s => s),
            identifiedDate: new Date(formData.identifiedDate).toISOString(),
            lastReviewDate: new Date().toISOString(),
            associatedAssets: [],
            regulatoryCompliance: [],
            tags: []
        });
        onSave();
        onClose();
    };

    const inputClass = "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium transition-all";
    const labelClass = "block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <form onSubmit={handleSubmit} className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
                    <h2 className="text-2xl font-extrabold text-slate-900">Log AI Risk Entry</h2>
                    <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-900 transition-all">
                        <X size={24} />
                    </button>
                </div>
                
                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[70vh] overflow-auto">
                    <div className="md:col-span-2">
                        <label className={labelClass}>Risk Title</label>
                        <input required className={inputClass} placeholder="e.g., Toxic output in medical advisor" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                    </div>
                    
                    <div className="md:col-span-2">
                        <label className={labelClass}>Risk Description</label>
                        <textarea required rows={3} className={inputClass} placeholder="Describe the technical context and triggering factors..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                    </div>

                    <div>
                        <label className={labelClass}>Category</label>
                        <select className={inputClass} value={formData.category} onChange={e => setFormData({...formData, category: e.target.value as AIRiskCategory})}>
                            {Object.values(AIRiskCategory).map(v => <option key={v} value={v}>{v}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className={labelClass}>Severity</label>
                        <select className={inputClass} value={formData.severity} onChange={e => setFormData({...formData, severity: e.target.value as AIRiskSeverity})}>
                            {Object.values(AIRiskSeverity).map(v => <option key={v} value={v}>{v}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className={labelClass}>Risk Owner</label>
                        <select className={inputClass} value={formData.ownerStakeholderId} onChange={e => setFormData({...formData, ownerStakeholderId: e.target.value})}>
                            {DUMMY_STAKEHOLDERS.map(s => <option key={s.id} value={s.id}>{s.name} ({s.department})</option>)}
                        </select>
                    </div>

                    <div>
                        <label className={labelClass}>Discovery Date</label>
                        <input type="date" className={inputClass} value={formData.identifiedDate} onChange={e => setFormData({...formData, identifiedDate: e.target.value})} />
                    </div>

                    <div className="md:col-span-2">
                        <label className={labelClass}>Affected AI Models (Comma Separated)</label>
                        <input className={inputClass} placeholder="Sent-NLP-3, VisionFlow-X" value={formData.affectedModels} onChange={e => setFormData({...formData, affectedModels: e.target.value})} />
                    </div>
                </div>

                <div className="p-8 bg-slate-50/50 border-t border-slate-100 flex justify-end gap-4">
                    <button type="button" onClick={onClose} className="px-6 py-3 font-bold text-slate-500 hover:text-slate-900 transition-all">Cancel</button>
                    <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-2xl font-bold shadow-xl shadow-indigo-600/20 transition-all">
                        Commit to Registry
                    </button>
                </div>
            </form>
        </div>
    );
};

export default App;
