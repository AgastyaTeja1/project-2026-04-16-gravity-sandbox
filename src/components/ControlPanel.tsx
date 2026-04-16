import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  RotateCcw,
  Trash2,
  MousePointer,
  Plus,
  Move,
  Eraser,
  Eye,
  EyeOff,
  Grid,
  ArrowRight,
  Tag,
} from 'lucide-react';
import type { SimulationState, BodyType } from '../types';
import { BODY_PRESETS, getBodyEmoji } from '../lib/bodyPresets';
import { clsx } from 'clsx';

type Tool = 'select' | 'add' | 'delete' | 'drag';

interface ControlPanelProps {
  state: SimulationState;
  activeTool: Tool;
  activeBodyType: BodyType;
  onToolChange: (tool: Tool) => void;
  onBodyTypeChange: (type: BodyType) => void;
  onTogglePause: () => void;
  onReset: () => void;
  onClear: () => void;
  onConfigChange: (updates: Partial<SimulationState>) => void;
}

const BODY_TYPES: BodyType[] = ['star', 'planet', 'moon', 'asteroid', 'black-hole', 'neutron-star'];

const TOOLS: { id: Tool; icon: React.ReactNode; label: string; shortcut: string }[] = [
  { id: 'select', icon: <MousePointer size={16} />, label: 'Select', shortcut: 'S' },
  { id: 'add', icon: <Plus size={16} />, label: 'Add Body', shortcut: 'A' },
  { id: 'drag', icon: <Move size={16} />, label: 'Move Body', shortcut: 'M' },
  { id: 'delete', icon: <Eraser size={16} />, label: 'Delete', shortcut: 'D' },
];

function GlassPanel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        'backdrop-blur-md bg-white/5 border border-white/10 rounded-xl',
        className
      )}
    >
      {children}
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-2">
      {children}
    </h3>
  );
}

export function ControlPanel({
  state,
  activeTool,
  activeBodyType,
  onToolChange,
  onBodyTypeChange,
  onTogglePause,
  onReset,
  onClear,
  onConfigChange,
}: ControlPanelProps) {
  return (
    <div className="flex flex-col gap-3 p-3 h-full overflow-y-auto scrollbar-thin">
      {/* Playback Controls */}
      <GlassPanel className="p-3">
        <SectionTitle>Simulation</SectionTitle>
        <div className="flex gap-2">
          <motion.button
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
            onClick={onTogglePause}
            className={clsx(
              'flex-1 flex items-center justify-center gap-2 py-2 rounded-lg font-medium text-sm transition-all',
              state.paused
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30'
                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
            )}
          >
            {state.paused ? <Play size={14} /> : <Pause size={14} />}
            {state.paused ? 'Resume' : 'Pause'}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
            onClick={onReset}
            className="px-3 py-2 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white border border-white/10 rounded-lg transition-all"
            title="Reset to initial scenario"
          >
            <RotateCcw size={14} />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
            onClick={onClear}
            className="px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg transition-all"
            title="Clear all bodies"
          >
            <Trash2 size={14} />
          </motion.button>
        </div>

        {/* Time Scale */}
        <div className="mt-3">
          <div className="flex justify-between text-xs text-white/50 mb-1">
            <span>Time Scale</span>
            <span className="text-white/70">{(state.timeScale / 1000).toFixed(0)}k×</span>
          </div>
          <input
            type="range"
            min={1000}
            max={10000000}
            step={1000}
            value={state.timeScale}
            onChange={(e) => onConfigChange({ timeScale: Number(e.target.value) })}
            className="w-full accent-violet-500 h-1 rounded-full"
          />
        </div>
      </GlassPanel>

      {/* Tools */}
      <GlassPanel className="p-3">
        <SectionTitle>Tools</SectionTitle>
        <div className="grid grid-cols-2 gap-1.5">
          {TOOLS.map((tool) => (
            <motion.button
              key={tool.id}
              whileTap={{ scale: 0.94 }}
              onClick={() => onToolChange(tool.id)}
              className={clsx(
                'flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all',
                activeTool === tool.id
                  ? 'bg-violet-500/30 text-violet-200 border border-violet-500/50 shadow-lg shadow-violet-500/20'
                  : 'bg-white/5 text-white/50 border border-white/10 hover:bg-white/10 hover:text-white/80'
              )}
            >
              {tool.icon}
              <span>{tool.label}</span>
              <span className="ml-auto text-white/30 text-[10px]">{tool.shortcut}</span>
            </motion.button>
          ))}
        </div>
      </GlassPanel>

      {/* Body Type (only when Add tool active) */}
      <AnimatePresence>
        {activeTool === 'add' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            <GlassPanel className="p-3">
              <SectionTitle>Body Type</SectionTitle>
              <div className="flex flex-col gap-1">
                {BODY_TYPES.map((type) => {
                  const preset = BODY_PRESETS[type];
                  return (
                    <motion.button
                      key={type}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => onBodyTypeChange(type)}
                      className={clsx(
                        'flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-all text-left',
                        activeBodyType === type
                          ? 'bg-violet-500/25 text-white border border-violet-500/40'
                          : 'bg-white/3 text-white/60 border border-transparent hover:bg-white/8 hover:text-white/80'
                      )}
                    >
                      <span className="text-base leading-none">{getBodyEmoji(type)}</span>
                      <div>
                        <div className="font-medium">{preset.name}</div>
                        <div className="text-white/30 text-[10px] truncate max-w-[120px]">
                          {preset.description}
                        </div>
                      </div>
                      <div
                        className="ml-auto w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: preset.color }}
                      />
                    </motion.button>
                  );
                })}
              </div>
              <p className="text-white/30 text-[10px] mt-2 leading-relaxed">
                Click to place · Drag to set velocity
              </p>
            </GlassPanel>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Display Options */}
      <GlassPanel className="p-3">
        <SectionTitle>Display</SectionTitle>
        <div className="flex flex-col gap-1.5">
          {[
            { key: 'showTrails', icon: <ArrowRight size={13} />, label: 'Orbital Trails' },
            { key: 'showVectors', icon: <ArrowRight size={13} />, label: 'Velocity Vectors' },
            { key: 'showLabels', icon: <Tag size={13} />, label: 'Body Labels' },
            { key: 'showGrid', icon: <Grid size={13} />, label: 'Grid Overlay' },
          ].map(({ key, icon, label }) => (
            <button
              key={key}
              onClick={() =>
                onConfigChange({ [key]: !state[key as keyof SimulationState] } as Partial<SimulationState>)
              }
              className={clsx(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-all',
                state[key as keyof SimulationState]
                  ? 'bg-white/10 text-white/80'
                  : 'bg-transparent text-white/30 hover:bg-white/5 hover:text-white/50'
              )}
            >
              {state[key as keyof SimulationState] ? (
                <Eye size={13} />
              ) : (
                <EyeOff size={13} />
              )}
              {icon}
              {label}
            </button>
          ))}
        </div>
      </GlassPanel>

      {/* Physics Config */}
      <GlassPanel className="p-3">
        <SectionTitle>Physics</SectionTitle>

        {/* Collision Mode */}
        <div className="mb-3">
          <div className="text-xs text-white/50 mb-1.5">Collision Mode</div>
          <div className="flex gap-1">
            {(['merge', 'elastic', 'none'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => onConfigChange({ collisionMode: mode })}
                className={clsx(
                  'flex-1 py-1.5 rounded-md text-xs capitalize transition-all',
                  state.collisionMode === mode
                    ? 'bg-violet-500/30 text-violet-200 border border-violet-500/40'
                    : 'bg-white/5 text-white/40 border border-white/10 hover:bg-white/10'
                )}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Trail Length */}
        <div>
          <div className="flex justify-between text-xs text-white/50 mb-1">
            <span>Trail Length</span>
            <span className="text-white/70">{state.trailLength}</span>
          </div>
          <input
            type="range"
            min={20}
            max={400}
            step={10}
            value={state.trailLength}
            onChange={(e) => onConfigChange({ trailLength: Number(e.target.value) })}
            className="w-full accent-violet-500 h-1 rounded-full"
          />
        </div>
      </GlassPanel>
    </div>
  );
}
