'use client';

import { AVAILABLE_MODELS, ModelConfig } from '@/types/chat';
import { cn } from '@/lib/utils';
import { Zap, Brain, Code, Cpu } from 'lucide-react';

interface ModelSelectorProps {
  selected: string;
  onSelect: (model: string) => void;
}

const modelIcons: Record<string, React.ReactNode> = {
  'mimo-v2.5-pro': <Brain size={16} />,
  'mimo-v2-flash': <Zap size={16} />,
  'mimo-v1': <Cpu size={16} />,
  'mimo-v2-code': <Code size={16} />,
};

const speedColors: Record<string, string> = {
  fast: 'text-green-400',
  medium: 'text-yellow-400',
  slow: 'text-orange-400',
};

export default function ModelSelector({ selected, onSelect }: ModelSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {AVAILABLE_MODELS.map(model => (
        <button
          key={model.id}
          onClick={() => onSelect(model.id)}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-all',
            selected === model.id
              ? 'border-blue-500 bg-blue-500/10 text-blue-400'
              : 'border-zinc-700 bg-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-white'
          )}
          title={model.description}
        >
          {modelIcons[model.id]}
          <span>{model.name}</span>
          <span className={cn('text-xs', speedColors[model.speed])}>
            {model.speed}
          </span>
        </button>
      ))}
    </div>
  );
}
