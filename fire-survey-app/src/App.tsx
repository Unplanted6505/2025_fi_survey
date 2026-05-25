import { useState, useEffect, useRef } from 'react';
import { useSurveyData } from './useSurveyData';
import { WealthMechanics } from './WealthMechanics';
import { RiskBehavior } from './RiskBehavior';
import { LifestyleCohorts } from './LifestyleCohorts';
import { MacroEducation } from './MacroEducation';
import { PoliticsAnalysis } from './PoliticsAnalysis';
import { 
  Filter, LayoutGrid, ShieldAlert, UserCircle, Globe, BarChart3, Info, X, Scale, ArrowDown, ChevronRight
} from 'lucide-react';

const formatCurrency = (val: number) => {
  if (Math.abs(val) >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
  if (Math.abs(val) >= 1000) return `$${(val / 1000).toFixed(0)}k`;
  return `$${val.toFixed(0)}`;
};

type TabType = 'wealth' | 'risk' | 'lifestyle' | 'macro' | 'politics';

function DataCleaningModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-6 flex justify-between items-center">
          <h2 className="text-xl font-bold">Data Cleaning & Methodology</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-8 space-y-6 font-sans text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          <section>
            <h3 className="text-slate-900 dark:text-white font-bold mb-2 uppercase tracking-wider text-xs">Primary Filters</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Status: Only <strong>COMPLETED</strong> survey responses are included.</li>
              <li>Currency: Standardized to <strong>United States Dollars (USD)</strong>.</li>
              <li>Outliers: Records with Net Worth below -$1M or above $50M were excluded to preserve chart scales and anonymity.</li>
            </ul>
          </section>
          <section>
            <h3 className="text-slate-900 dark:text-white font-bold mb-2 uppercase tracking-wider text-xs">Derived Logic</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Savings Rate:</strong> Calculated as <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">Investments / Total Income</code>. If investments were missing or implausible (&gt; Income), the system falls back to <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">(Income - Expenses) / Income</code>.</li>
              <li><strong>Net Worth:</strong> Calculated as <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">Total Assets - Total Debt</code>.</li>
              <li><strong>Liquidity:</strong> Defined as <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">Cash + Taxable Brokerage</code> assets.</li>
            </ul>
          </section>
          <section>
            <h3 className="text-slate-900 dark:text-white font-bold mb-2 uppercase tracking-wider text-xs">Normalization</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Industry names and FIRE types were mapped to consistent categories (e.g., "LeanFI" -&gt; "Lean").</li>
              <li>Invalid numeric strings (including $, %, and commas) were stripped and cast to floats.</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const { data, globalMedians, filters, toggleFilter } = useSurveyData();
  const [activeTab, setActiveTab] = useState<TabType>('wealth');
  const [showModal, setShowModal] = useState(false);
  const lastTriggerRef = useRef(0);

  const tabs = [
    { id: 'wealth', label: 'Wealth Mechanics', icon: LayoutGrid },
    { id: 'risk', label: 'Risk & Behavior', icon: ShieldAlert },
    { id: 'lifestyle', label: 'Lifestyle & Cohorts', icon: UserCircle },
    { id: 'macro', label: 'Macro & Education', icon: Globe },
    { id: 'politics', label: 'Politics & Beliefs', icon: Scale },
  ] as const;

  // Multi-Directional Flip Logic
  useEffect(() => {
    const handleScroll = () => {
      const now = Date.now();
      if (now - lastTriggerRef.current < 1500) return; // Cooldown for smooth transition

      const scrollPosition = window.innerHeight + window.scrollY;
      const thresholdBottom = document.documentElement.scrollHeight - 10;

      // Downward Flip
      if (scrollPosition >= thresholdBottom) {
        const currentIndex = tabs.findIndex(t => t.id === activeTab);
        if (currentIndex < tabs.length - 1) {
          lastTriggerRef.current = now;
          setActiveTab(tabs[currentIndex + 1].id);
          window.scrollTo({ top: 0, behavior: 'instant' });
        }
      }
    };

    const handleWheel = (e: WheelEvent) => {
      const now = Date.now();
      if (now - lastTriggerRef.current < 1500) return;

      // Upward Flip Intent (only if at the very top)
      if (window.scrollY === 0 && e.deltaY < -50) {
        const currentIndex = tabs.findIndex(t => t.id === activeTab);
        if (currentIndex > 0) {
          lastTriggerRef.current = now;
          setActiveTab(tabs[currentIndex - 1].id);
          // When going up, we want to start at the bottom of the previous section? 
          // Actually, standard "infinite" usually puts you at the top of the NEW page.
          window.scrollTo({ top: 0, behavior: 'instant' });
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('wheel', handleWheel);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', handleWheel);
    };
  }, [activeTab, tabs]);

  if (!globalMedians) return <div className="p-20 text-center font-mono text-slate-400">LOADING CORE ENGINE...</div>;

  const nextTab = tabs[tabs.findIndex(t => t.id === activeTab) + 1];

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-blue-100">
      {showModal && <DataCleaningModal onClose={() => setShowModal(false)} />}
      
      {/* Technical Header */}
      <nav className="sticky top-0 z-50 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-8 py-4 shadow-sm">
        <div className="max-w-screen-2xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-1.5 rounded shadow-lg shadow-blue-500/20">
              <BarChart3 className="text-white w-4 h-4" />
            </div>
            <span className="font-bold tracking-tight text-xl">2025 FIRE <span className="text-blue-600">Survey</span></span>
          </div>
          
          <div className="hidden lg:flex items-center space-x-8 text-xs font-mono font-bold uppercase tracking-widest text-slate-400">
            <div className="flex flex-col items-end">
              <span className="opacity-50 text-[10px]">Median NW</span>
              <span className="text-slate-900 dark:text-white">{formatCurrency(globalMedians.netWorth)}</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="opacity-50 text-[10px]">Median Income</span>
              <span className="text-slate-900 dark:text-white">{formatCurrency(globalMedians.income)}</span>
            </div>
            <div className="flex flex-col items-end pr-4 border-r border-slate-200 dark:border-slate-800">
              <span className="opacity-50 text-[10px]">N-Count</span>
              <span className="text-slate-900 dark:text-white">{globalMedians.count}</span>
            </div>
            <button 
              onClick={() => setShowModal(true)}
              className="flex items-center space-x-2 text-blue-600 hover:text-blue-500 transition-colors"
            >
              <Info className="w-4 h-4" />
              <span>Methodology</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-screen-2xl mx-auto px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* Controls Sidebar */}
          <aside className="lg:w-72 flex-shrink-0 space-y-8">
            <div className="sticky top-28 space-y-8">
              <div>
                <h3 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 pl-4">Perspective</h3>
                <div className="space-y-1">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                        activeTab === tab.id 
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                          : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900'
                      }`}
                    >
                      <tab.icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-8 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-6 px-4">
                  <h3 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-[0.2em]">Live Filters</h3>
                  <Filter className="w-3 h-3 text-slate-300" />
                </div>
                
                <div className="space-y-8 px-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-3 block">FIRE Type</label>
                    <div className="flex flex-wrap gap-2">
                      {['Lean', 'Standard', 'Chubby', 'Fat'].map(type => (
                        <button
                          key={type}
                          onClick={() => toggleFilter('fireType', type)}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border ${
                            filters.fireType === type 
                            ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
                            : 'text-slate-500 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-3 block">Age Bracket</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['26-30', '31-35', '36-40', '41-45', '46-50'].map(age => (
                        <button
                          key={age}
                          onClick={() => toggleFilter('age', age)}
                          className={`text-center py-2 rounded-lg text-[10px] font-bold transition-all border ${
                            filters.age === age 
                            ? 'bg-blue-600 text-white border-blue-600' 
                            : 'text-slate-500 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          {age}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {Object.values(filters).some(v => v !== null) && (
                  <div className="mt-8 mx-4 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-900/30">
                    <p className="text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase tracking-tight mb-1">
                      Global Slice Active
                    </p>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {Object.values(filters).filter(Boolean).join(' • ')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* Main Content Area */}
          <div className="flex-1 min-w-0">
            <div className="mb-12">
              <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                {tabs.find(t => t.id === activeTab)?.label}
              </h1>
              <p className="text-slate-500 mt-4 text-lg max-w-3xl leading-relaxed">
                Exploring the technical nuances of the 2025 Reddit /r/FinancialIndependence survey. 
                Multi-dimensional analysis for the data-driven FIRE practitioner.
              </p>
            </div>

            <div className="space-y-8 min-h-[60vh]">
              {activeTab === 'wealth' && <WealthMechanics data={data} />}
              {activeTab === 'risk' && <RiskBehavior data={data} />}
              {activeTab === 'lifestyle' && <LifestyleCohorts data={data} />}
              {activeTab === 'macro' && <MacroEducation data={data} />}
              {activeTab === 'politics' && <PoliticsAnalysis data={data} />}
            </div>

            {nextTab && (
              <div className="mt-20 py-20 border-t border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-slate-400 group">
                <p className="text-[10px] font-mono font-bold uppercase tracking-[0.3em] mb-4">Continue Analysis</p>
                <button 
                  onClick={() => {
                    setActiveTab(nextTab.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="flex items-center space-x-4 text-2xl font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors"
                >
                  <span>Next: {nextTab.label}</span>
                  <ChevronRight className="w-6 h-6 transform group-hover:translate-x-2 transition-transform" />
                </button>
                <div className="mt-8 flex flex-col items-center animate-bounce">
                  <span className="text-[10px] font-bold uppercase tracking-widest opacity-50 mb-2">Scroll to flip</span>
                  <ArrowDown className="w-4 h-4 opacity-50" />
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="max-w-screen-2xl mx-auto px-8 py-16 border-t border-slate-200 dark:border-slate-800 mt-20 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-[0.3em] text-center">
        The 2025 FIRE Technical Compendium // Derived from r/FinancialIndependence Survey Data
      </footer>
    </div>
  );
}
