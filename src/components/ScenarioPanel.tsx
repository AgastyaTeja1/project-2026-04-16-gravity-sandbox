import { motion } from 'framer-motion';
import type { Scenario } from '../types';
import { SCENARIOS } from '../lib/scenarios';
import { clsx } from 'clsx';

interface ScenarioPanelProps {
  onLoadScenario: (scenario: Scenario) => void;
  currentScenarioId?: string;
}

const SCENARIO_ICONS: Record<string, string> = {
  'solar-system': '☀️',
  'binary-stars': '✨',
  'figure-eight': '♾️',
  'black-hole': '⚫',
  'triple-system': '🔺',
  'asteroid-belt': '💫',
  empty: '⬜',
};

export function ScenarioPanel({ onLoadScenario, currentScenarioId }: ScenarioPanelProps) {
  return (
    <div className="flex flex-col gap-2 p-3 h-full overflow-y-auto">
      <h3 className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-1">
        Scenarios
      </h3>
      <div className="flex flex-col gap-1.5">
        {SCENARIOS.map((scenario, idx) => (
          <motion.button
            key={scenario.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ x: 3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onLoadScenario(scenario)}
            className={clsx(
              'flex items-start gap-2.5 p-2.5 rounded-lg text-left transition-all border',
              currentScenarioId === scenario.id
                ? 'bg-violet-500/20 border-violet-500/40 text-white'
                : 'bg-white/3 border-white/8 text-white/70 hover:bg-white/8 hover:border-white/15'
            )}
          >
            <span className="text-xl mt-0.5 leading-none">
              {SCENARIO_ICONS[scenario.id] ?? '🌌'}
            </span>
            <div>
              <div className="font-medium text-xs text-white/90">{scenario.name}</div>
              <div className="text-[10px] text-white/40 leading-relaxed mt-0.5">
                {scenario.description}
              </div>
              <div className="text-[10px] text-white/30 mt-1">
                {scenario.bodies.length} {scenario.bodies.length === 1 ? 'body' : 'bodies'}
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      <div className="mt-auto pt-3 border-t border-white/10">
        <p className="text-[10px] text-white/25 leading-relaxed text-center">
          Scroll to zoom · Pan to explore
          <br />
          Add bodies with drag to set velocity
        </p>
      </div>
    </div>
  );
}
