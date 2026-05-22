'use client';

import { useState } from 'react';
import { Plus, MessageSquare, Trash2, Download, Settings, ChevronLeft, ChevronRight } from 'lucide-react';
import { Conversation } from '@/types/chat';
import { cn, formatTimestamp, formatTokens, formatCost } from '@/lib/utils';

interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onExport: (id: string, format: 'json' | 'markdown') => void;
}

export default function Sidebar({ conversations, activeId, onSelect, onNew, onDelete, onExport }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [exportMenu, setExportMenu] = useState<string | null>(null);

  return (
    <div className={cn(
      'flex flex-col h-full bg-zinc-900 border-r border-zinc-800 transition-all duration-300',
      collapsed ? 'w-16' : 'w-80'
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-zinc-800">
        {!collapsed && <h1 className="text-lg font-bold text-white">MimoAI Studio</h1>}
        <button onClick={() => setCollapsed(!collapsed)} className="p-1 hover:bg-zinc-800 rounded">
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* New Chat */}
      <button
        onClick={onNew}
        className="flex items-center gap-2 m-3 p-3 rounded-lg border border-zinc-700 hover:bg-zinc-800 transition-colors text-white"
      >
        <Plus size={18} />
        {!collapsed && <span>New Conversation</span>}
      </button>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {conversations.map(conv => (
          <div
            key={conv.id}
            className={cn(
              'group flex items-center gap-2 px-3 py-2 mx-2 rounded-lg cursor-pointer transition-colors',
              activeId === conv.id ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-white'
            )}
            onClick={() => onSelect(conv.id)}
          >
            <MessageSquare size={16} className="shrink-0" />
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm truncate">{conv.title}</p>
                <p className="text-xs text-zinc-500">{formatTokens(conv.totalTokens)} tokens · {formatCost(conv.totalCost)}</p>
              </div>
            )}
            {!collapsed && (
              <div className="hidden group-hover:flex items-center gap-1">
                <button
                  onClick={(e) => { e.stopPropagation(); setExportMenu(exportMenu === conv.id ? null : conv.id); }}
                  className="p-1 hover:bg-zinc-700 rounded"
                >
                  <Download size={14} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete(conv.id); }}
                  className="p-1 hover:bg-red-900/50 rounded"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )}
            {exportMenu === conv.id && (
              <div className="absolute right-4 bg-zinc-800 border border-zinc-700 rounded-lg shadow-xl z-50">
                <button onClick={(e) => { e.stopPropagation(); onExport(conv.id, 'json'); setExportMenu(null); }}
                  className="block w-full px-4 py-2 text-sm hover:bg-zinc-700 rounded-t-lg text-left">Export JSON</button>
                <button onClick={(e) => { e.stopPropagation(); onExport(conv.id, 'markdown'); setExportMenu(null); }}
                  className="block w-full px-4 py-2 text-sm hover:bg-zinc-700 rounded-b-lg text-left">Export Markdown</button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Footer */}
      {!collapsed && (
        <div className="p-3 border-t border-zinc-800">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <Settings size={14} />
            <span>v1.0.0 · Mimo API</span>
          </div>
        </div>
      )}
    </div>
  );
}
