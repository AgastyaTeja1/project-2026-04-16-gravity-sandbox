import { motion } from 'framer-motion';
import type { SimulationState, CelestialBody } from '../types';
import { formatScientific } from '../lib/physics';
import { getBodyEmoji } from '../lib/bodyPresets';
import { Trash2 } from 'lucide-react';

interface StatsPanelProps {
  state: SimulationState;
  selectedBody: CelestialBody | null;
  onBodyRemove: (id: string) => void;
  onBodyUpdate: (id: string, updates: Partial<CelestialBody>) => void;
}

function StatRow({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="flex justify-between items-center py-1 border-b border-white/5 last:border-0">
      <span className="text-xs text-white/40">{label}</span>
      <span className="text-xs text-white/80 font-mono">
        {value}
        {unit && <span className="text-white/30 ml-1">{unit}</span>}
      </span>
    </div>
  );
}

export function StatsPanel({ state, selectedBody, onBodyRemove, onBodyUpdate }: StatsPanelProps) {
  const momentum = Math.sqrt(state.totalMomentum);

  return (
    <div className="flex flex-col gap-3 p-3 h-full overflow-y-auto">
      {/* Simulation Stats */}
      <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-xl p-3">
        <h3 className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-2">
          System Stats
        </h3>
        <StatRow label="Bodies" value={String(state.bodies.length)} />
        <StatRow label="Step" value={String(state.stepCount)} />
        <StatRow
          label="Total Energy"
          value={isFinite(state.totalEnergy) ? formatScientific(Math.abs(state.totalEnergy)) : '—'}
          unit="J"
        />
        <StatRow
          label="Momentum"
          value={isFinite(momentum) ? formatScientific(Math.abs(momentum)) : '—'}
          unit="kg·m/s"
        />
        <StatRow label="Time Scale" value={`${(state.timeScale / 1000).toFixed(0)}k×`} />
        <StatRow label="Collision" value={state.collisionMode} />
      </div>

      {/* Selected Body */}
      {selectedBody ? (
        <motion.div
          key={selectedBody.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="backdrop-blur-md bg-white/5 border border-violet-500/30 rounded-xl p-3"
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-violet-300/70 uppercase tracking-widest">
              Selected Body
            </h3>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => onBodyRemove(selectedBody.id)}
              className="p-1 rounded text-red-400/60 hover:text-red-400 hover:bg-red-500/10 transition-all"
            >
              <Trash2 size={12} />
            </motion.button>
          </div>

          {/* Body header */}
          <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/10">
            <span className="text-xl">{getBodyEmoji(selectedBody.type)}</span>
            <div>
              <input
                value={selectedBody.name}
                onChange={(e) => onBodyUpdate(selectedBody.id, { name: e.target.value })}
                className="bg-transparent text-sm font-medium text-white/90 w-full outline-none border-b border-transparent focus:border-violet-400/50 transition-colors"
              />
              <div className="text-[10px] text-white/30 capitalize">{selectedBody.type}</div>
            </div>
            <div
              className="ml-auto w-4 h-4 rounded-full flex-shrink-0"
              style={{ backgroundColor: selectedBody.color }}
            />
          </div>

          <StatRow label="Position X" value={selectedBody.x.toFixed(1)} unit="m" />
          <StatRow label="Position Y" value={selectedBody.y.toFixed(1)} unit="m" />
          <StatRow
            label="Velocity X"
            value={selectedBody.vx.toFixed(0)}
            unit="m/s"
          />
          <StatRow
            label="Velocity Y"
            value={selectedBody.vy.toFixed(0)}
            unit="m/s"
          />
          <StatRow
            label="Speed"
            value={Math.sqrt(selectedBody.vx ** 2 + selectedBody.vy ** 2).toFixed(0)}
            unit="m/s"
          />
          <StatRow
            label="Mass"
            value={formatScientific(selectedBody.mass)}
            unit="kg"
          />
          <StatRow label="Radius" value={String(selectedBody.radius)} unit="px" />
          <StatRow label="Age" value={String(selectedBody.age)} unit="steps" />

          {/* Mass slider */}
          <div className="mt-3 pt-2 border-t border-white/10">
            <div className="flex justify-between text-xs text-white/40 mb-1">
              <span>Mass (log scale)</span>
            </div>
            <input
              type="range"
              min={15}
              max={32}
              step={0.1}
              value={Math.log10(selectedBody.mass)}
              onChange={(e) => {
                const newMass = Math.pow(10, Number(e.target.value));
                onBodyUpdate(selectedBody.id, { mass: newMass });
              }}
              className="w-full accent-violet-500 h-1 rounded-full"
            />
            <div className="text-[10px] text-white/30 mt-1 text-right font-mono">
              {formatScientific(selectedBody.mass)} kg
            </div>
          </div>
        </motion.div>
      ) : (
        <div className="backdrop-blur-md bg-white/3 border border-white/8 rounded-xl p-3">
          <p className="text-xs text-white/25 text-center">
            Click a body to inspect and edit
          </p>
        </div>
      )}

      {/* Body List */}
      {state.bodies.length > 0 && (
        <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-xl p-3">
          <h3 className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-2">
            Bodies ({state.bodies.length})
          </h3>
          <div className="flex flex-col gap-1 max-h-48 overflow-y-auto">
            {state.bodies.map((body) => (
              <div
                key={body.id}
                className="flex items-center gap-2 py-1 px-1.5 rounded text-xs"
              >
                <span>{getBodyEmoji(body.type)}</span>
                <span className="text-white/60 truncate flex-1">{body.name}</span>
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: body.color }}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
