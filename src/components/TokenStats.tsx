'use client';

import { Conversation } from '@/types/chat';
import { formatTokens, formatCost } from '@/lib/utils';
import { Activity, DollarSign, MessageSquare, Cpu } from 'lucide-react';

interface TokenStatsProps {
  conversation: Conversation | null;
}

export default function TokenStats({ conversation }: TokenStatsProps) {
  if (!conversation) return null;

  const stats = [
    { icon: <MessageSquare size={14} />, label: 'Messages', value: conversation.messages.length.toString() },
    { icon: <Cpu size={14} />, label: 'Total Tokens', value: formatTokens(conversation.totalTokens) },
    { icon: <DollarSign size={14} />, label: 'Est. Cost', value: formatCost(conversation.totalCost) },
    { icon: <Activity size={14} />, label: 'Model', value: conversation.model },
  ];

  return (
    <div className="flex items-center gap-4 px-4 py-2 bg-zinc-900/50 border-b border-zinc-800 overflow-x-auto">
      {stats.map((stat, i) => (
        <div key={i} className="flex items-center gap-2 text-xs text-zinc-400 shrink-0">
          {stat.icon}
          <span>{stat.label}:</span>
          <span className="text-white font-medium">{stat.value}</span>
        </div>
      ))}
    </div>
  );
}
