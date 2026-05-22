'use client';

import { Message } from '@/types/chat';
import { cn, formatTimestamp, formatTokens, formatCost } from '@/lib/utils';
import { User, Bot, Copy, Check } from 'lucide-react';
import { useState } from 'react';

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn('flex gap-3 group', isUser ? 'flex-row-reverse' : 'flex-row')}>
      {/* Avatar */}
      <div className={cn(
        'flex items-center justify-center w-8 h-8 rounded-lg shrink-0',
        isUser ? 'bg-blue-600' : 'bg-emerald-600'
      )}>
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>

      {/* Content */}
      <div className={cn('flex flex-col gap-1 max-w-[70%]', isUser ? 'items-end' : 'items-start')}>
        <div className={cn(
          'relative px-4 py-3 rounded-2xl text-sm leading-relaxed',
          isUser
            ? 'bg-blue-600 text-white rounded-br-md'
            : 'bg-zinc-800 text-zinc-100 rounded-bl-md'
        )}>
          <div className="whitespace-pre-wrap" dangerouslySetInnerHTML={{
            __html: message.content
              .replace(/\`\`\`(\w*)\n([\s\S]*?)\`\`\`/g, '<pre class="bg-zinc-900 rounded p-2 my-2 overflow-x-auto"><code>$2</code></pre>')
              .replace(/\`([^\`]+)\`/g, '<code class="bg-zinc-900/50 px-1 rounded">$1</code>')
              .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
              .replace(/\*([^*]+)\*/g, '<em>$1</em>')
              .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-blue-400 underline" target="_blank">$1</a>')
          }} />
          
          {/* Copy button */}
          <button
            onClick={handleCopy}
            className="absolute -right-2 -top-2 hidden group-hover:flex items-center justify-center w-6 h-6 bg-zinc-700 rounded-full"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
          </button>
        </div>

        {/* Metadata */}
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <span>{formatTimestamp(message.timestamp)}</span>
          {message.model && <span>· {message.model}</span>}
          {message.tokenUsage && (
            <>
              <span>· {formatTokens(message.tokenUsage.totalTokens)} tokens</span>
              <span>· {formatCost(message.tokenUsage.estimatedCost)}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
