import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Atom, ChevronLeft, ChevronRight, Info, X } from 'lucide-react';
import { SimulationCanvas } from './components/SimulationCanvas';
import { ControlPanel } from './components/ControlPanel';
import { ScenarioPanel } from './components/ScenarioPanel';
import { StatsPanel } from './components/StatsPanel';
import { useSimulation } from './lib/useSimulation';
import type { BodyType, Scenario, SimulationState } from './types';

type Tool = 'select' | 'add' | 'delete' | 'drag';
type Panel = 'controls' | 'scenarios' | 'stats';

function App() {
  const {
    state,
    loadScenario,
    addBody,
    removeBody,
    updateBody,
    togglePause,
    reset,
    updateConfig,
    clearBodies,
  } = useSimulation();

  const [activeTool, setActiveTool] = useState<Tool>('select');
  const [activeBodyType, setActiveBodyType] = useState<BodyType>('planet');
  const [selectedBodyId, setSelectedBodyId] = useState<string | null>(null);
  const [activePanel, setActivePanel] = useState<Panel>('controls');
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [showHelp, setShowHelp] = useState(false);
  const [currentScenarioId, setCurrentScenarioId] = useState('solar-system');

  const selectedBody =
    state.bodies.find((b) => b.id === selectedBodyId) ?? null;

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      switch (e.key.toLowerCase()) {
        case 's': setActiveTool('select'); break;
        case 'a': setActiveTool('add'); break;
        case 'm': setActiveTool('drag'); break;
        case 'd': setActiveTool('delete'); break;
        case ' ':
          e.preventDefault();
          togglePause();
          break;
        case 'escape':
          setSelectedBodyId(null);
          setActiveTool('select');
          break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [togglePause]);

  const handleLoadScenario = useCallback(
    (scenario: Scenario) => {
      loadScenario(scenario);
      setCurrentScenarioId(scenario.id);
      setSelectedBodyId(null);
    },
    [loadScenario]
  );

  const handleBodySelect = useCallback((id: string | null) => {
    setSelectedBodyId(id);
    if (id) setActivePanel('stats');
  }, []);

  const handleConfigChange = useCallback(
    (updates: Partial<SimulationState>) => {
      updateConfig(updates);
    },
    [updateConfig]
  );

  return (
    <div className="h-screen w-screen bg-[#030308] text-white flex flex-col overflow-hidden">
      {/* Header */}
      <header className="flex-shrink-0 flex items-center justify-between px-4 py-2 border-b border-white/8 backdrop-blur-md bg-black/30 z-10">
        <div className="flex items-center gap-2.5">
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="text-violet-400"
          >
            <Atom size={20} />
          </motion.div>
          <div>
            <h1 className="text-sm font-bold tracking-wide bg-gradient-to-r from-violet-300 to-cyan-300 bg-clip-text text-transparent">
              Gravity Sandbox
            </h1>
            <p className="text-[10px] text-white/30">N-Body Physics Simulator</p>
          </div>
        </div>

        {/* Center: Status pill */}
        <motion.div
          animate={{
            boxShadow: state.paused
              ? '0 0 0px rgba(245, 158, 11, 0)'
              : '0 0 12px rgba(167, 139, 250, 0.3)',
          }}
          className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10"
        >
          <div
            className={`w-1.5 h-1.5 rounded-full ${
              state.paused ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'
            }`}
          />
          <span className="text-[11px] text-white/60">
            {state.paused ? 'Paused' : 'Running'} · {state.bodies.length} bodies
          </span>
        </motion.div>

        {/* Right: Panel tabs + help */}
        <div className="flex items-center gap-2">
          <div className="flex bg-white/5 border border-white/10 rounded-lg overflow-hidden">
            {(['controls', 'scenarios', 'stats'] as Panel[]).map((panel) => (
              <button
                key={panel}
                onClick={() => setActivePanel(panel)}
                className={`px-3 py-1.5 text-xs capitalize transition-all ${
                  activePanel === panel
                    ? 'bg-violet-500/30 text-violet-200'
                    : 'text-white/40 hover:text-white/70'
                }`}
              >
                {panel}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowHelp(true)}
            className="p-1.5 text-white/40 hover:text-white/70 transition-colors rounded-lg hover:bg-white/5"
          >
            <Info size={16} />
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel */}
        <AnimatePresence>
          {leftOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 240, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex-shrink-0 border-r border-white/8 overflow-hidden bg-black/20 backdrop-blur-sm"
              style={{ width: 240 }}
            >
              {activePanel === 'controls' && (
                <ControlPanel
                  state={state}
                  activeTool={activeTool}
                  activeBodyType={activeBodyType}
                  onToolChange={setActiveTool}
                  onBodyTypeChange={setActiveBodyType}
                  onTogglePause={togglePause}
                  onReset={reset}
                  onClear={clearBodies}
                  onConfigChange={handleConfigChange}
                />
              )}
              {activePanel === 'scenarios' && (
                <ScenarioPanel
                  onLoadScenario={handleLoadScenario}
                  currentScenarioId={currentScenarioId}
                />
              )}
              {activePanel === 'stats' && (
                <StatsPanel
                  state={state}
                  selectedBody={selectedBody}
                  onBodyRemove={removeBody}
                  onBodyUpdate={updateBody}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Collapse toggle */}
        <button
          onClick={() => setLeftOpen((v) => !v)}
          className="flex-shrink-0 flex items-center justify-center w-4 bg-white/3 hover:bg-white/8 border-r border-white/8 transition-colors"
        >
          {leftOpen ? (
            <ChevronLeft size={12} className="text-white/30" />
          ) : (
            <ChevronRight size={12} className="text-white/30" />
          )}
        </button>

        {/* Canvas */}
        <div className="flex-1 relative overflow-hidden">
          <SimulationCanvas
            state={state}
            selectedBodyId={selectedBodyId}
            activeTool={activeTool}
            activeBodyType={activeBodyType}
            onBodySelect={handleBodySelect}
            onBodyAdd={addBody}
            onBodyRemove={removeBody}
            onBodyUpdate={updateBody}
          />

          {/* Keyboard hints overlay */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
            {[
              { key: 'Space', label: 'Pause' },
              { key: 'S', label: 'Select' },
              { key: 'A', label: 'Add' },
              { key: 'D', label: 'Delete' },
              { key: 'Scroll', label: 'Zoom' },
            ].map(({ key, label }) => (
              <div
                key={key}
                className="flex items-center gap-1 px-2 py-1 bg-black/40 backdrop-blur-sm border border-white/10 rounded text-[10px] text-white/30"
              >
                <kbd className="font-mono text-white/50">{key}</kbd>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right toggle */}
        <button
          onClick={() => setRightOpen((v) => !v)}
          className="flex-shrink-0 flex items-center justify-center w-4 bg-white/3 hover:bg-white/8 border-l border-white/8 transition-colors"
        >
          {rightOpen ? (
            <ChevronRight size={12} className="text-white/30" />
          ) : (
            <ChevronLeft size={12} className="text-white/30" />
          )}
        </button>

        {/* Right Stats Panel (always stats) */}
        <AnimatePresence>
          {rightOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 220, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex-shrink-0 border-l border-white/8 overflow-hidden bg-black/20 backdrop-blur-sm"
              style={{ width: 220 }}
            >
              <StatsPanel
                state={state}
                selectedBody={selectedBody}
                onBodyRemove={removeBody}
                onBodyUpdate={updateBody}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Help Modal */}
      <AnimatePresence>
        {showHelp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
            onClick={() => setShowHelp(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0D0D1A] border border-white/15 rounded-2xl p-6 max-w-md w-full mx-4 relative"
            >
              <button
                onClick={() => setShowHelp(false)}
                className="absolute top-4 right-4 text-white/40 hover:text-white/70 transition-colors"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <Atom size={22} className="text-violet-400" />
                <h2 className="text-lg font-bold bg-gradient-to-r from-violet-300 to-cyan-300 bg-clip-text text-transparent">
                  Gravity Sandbox
                </h2>
              </div>

              <p className="text-white/60 text-sm mb-4 leading-relaxed">
                Simulate N-body gravitational physics in real time. Place stars, planets,
                black holes, and more — then watch orbital mechanics unfold.
              </p>

              <div className="space-y-3">
                <div>
                  <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">
                    Controls
                  </h3>
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    {[
                      ['Space', 'Pause / Resume'],
                      ['S', 'Select tool'],
                      ['A', 'Add body tool'],
                      ['D', 'Delete tool'],
                      ['M', 'Move/drag tool'],
                      ['Esc', 'Deselect'],
                      ['Scroll', 'Zoom in/out'],
                      ['Click+drag (canvas)', 'Pan view'],
                      ['Click+drag (add)', 'Set velocity'],
                    ].map(([key, desc]) => (
                      <div key={key} className="flex items-center gap-2 py-0.5">
                        <kbd className="bg-white/10 px-1.5 py-0.5 rounded font-mono text-white/70 text-[10px]">
                          {key}
                        </kbd>
                        <span className="text-white/40">{desc}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-white/10 pt-3">
                  <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">
                    Physics
                  </h3>
                  <p className="text-xs text-white/40 leading-relaxed">
                    Uses Newtonian gravity (F = Gm₁m₂/r²) with symplectic Euler integration
                    and 4 substeps per frame for stability. Collisions can merge, bounce
                    elastically, or pass through.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
