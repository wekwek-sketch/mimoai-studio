'use client';

import { useState, useEffect, useRef } from 'react';
import Sidebar from '@/components/Sidebar';
import ModelSelector from '@/components/ModelSelector';
import MessageBubble from '@/components/MessageBubble';
import ChatInput from '@/components/ChatInput';
import TokenStats from '@/components/TokenStats';
import { Message, Conversation, AVAILABLE_MODELS } from '@/types/chat';
import { generateId } from '@/lib/utils';

const STORAGE_KEY = 'mimoai-conversations';

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState('mimo-v2-flash');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setConversations(JSON.parse(saved));
      } catch {}
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  }, [conversations]);

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversations, activeId]);

  const activeConversation = conversations.find(c => c.id === activeId) || null;

  const handleNewConversation = () => {
    const conv: Conversation = {
      id: generateId(),
      title: 'New Conversation',
      messages: [],
      model: selectedModel,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      totalTokens: 0,
      totalCost: 0,
    };
    setConversations(prev => [conv, ...prev]);
    setActiveId(conv.id);
  };

  const handleDeleteConversation = (id: string) => {
    setConversations(prev => prev.filter(c => c.id !== id));
    if (activeId === id) setActiveId(null);
  };

  const handleExport = (id: string, format: 'json' | 'markdown') => {
    const conv = conversations.find(c => c.id === id);
    if (!conv) return;

    let content: string;
    let filename: string;
    let type: string;

    if (format === 'json') {
      content = JSON.stringify(conv, null, 2);
      filename = `${conv.title.replace(/[^a-z0-9]/gi, '_')}.json`;
      type = 'application/json';
    } else {
      content = `# ${conv.title}\n\n`;
      content += `Model: ${conv.model} | Tokens: ${conv.totalTokens} | Cost: $${conv.totalCost.toFixed(4)}\n\n---\n\n`;
      conv.messages.forEach(m => {
        content += `**${m.role === 'user' ? 'You' : 'MimoAI'}** (${new Date(m.timestamp).toLocaleString()})\n\n${m.content}\n\n---\n\n`;
      });
      filename = `${conv.title.replace(/[^a-z0-9]/gi, '_')}.md`;
      type = 'text/markdown';
    }

    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSend = async (content: string) => {
    if (!activeId) {
      handleNewConversation();
      // Wait for state update
      await new Promise(r => setTimeout(r, 50));
    }

    const convId = activeId || conversations[0]?.id;
    if (!convId) return;

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    // Update conversation with user message
    setConversations(prev => prev.map(c => {
      if (c.id !== convId) return c;
      const isFirstMessage = c.messages.length === 0;
      return {
        ...c,
        title: isFirstMessage ? content.slice(0, 50) + (content.length > 50 ? '...' : '') : c.title,
        messages: [...c.messages, userMessage],
        updatedAt: Date.now(),
      };
    }));

    setIsLoading(true);

    try {
      const conv = conversations.find(c => c.id === convId);
      const allMessages = [...(conv?.messages || []), userMessage].map(m => ({
        role: m.role,
        content: m.content,
      }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: allMessages,
          model: selectedModel,
          stream: true,
        }),
      });

      if (!response.ok) throw new Error('Failed to get response');

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';
      let promptTokens = Math.floor(content.length / 4);

      const assistantMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
        model: selectedModel,
      };

      // Add empty assistant message
      setConversations(prev => prev.map(c => {
        if (c.id !== convId) return c;
        return { ...c, messages: [...c.messages, assistantMessage] };
      }));

      // Stream response
      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            try {
              const data = JSON.parse(line.slice(6));
              const delta = data.choices?.[0]?.delta?.content;
              if (delta) {
                assistantContent += delta;
                const currentContent = assistantContent;
                setConversations(prev => prev.map(c => {
                  if (c.id !== convId) return c;
                  return {
                    ...c,
                    messages: c.messages.map(m =>
                      m.id === assistantMessage.id ? { ...m, content: currentContent } : m
                    ),
                  };
                }));
              }
            } catch {}
          }
        }
      }

      // Calculate token usage
      const completionTokens = Math.floor(assistantContent.length / 4);
      const modelConfig = AVAILABLE_MODELS.find(m => m.id === selectedModel);
      const cost = modelConfig
        ? (promptTokens / 1000) * modelConfig.costPer1kInput + (completionTokens / 1000) * modelConfig.costPer1kOutput
        : 0;

      // Finalize message with token usage
      setConversations(prev => prev.map(c => {
        if (c.id !== convId) return c;
        return {
          ...c,
          messages: c.messages.map(m =>
            m.id === assistantMessage.id
              ? {
                  ...m,
                  content: assistantContent,
                  tokenUsage: {
                    promptTokens,
                    completionTokens,
                    totalTokens: promptTokens + completionTokens,
                    estimatedCost: cost,
                  },
                }
              : m
          ),
          totalTokens: c.totalTokens + promptTokens + completionTokens,
          totalCost: c.totalCost + cost,
        };
      }));
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: '⚠️ Error: Failed to get response. Please check your API key and try again.',
        timestamp: Date.now(),
      };
      setConversations(prev => prev.map(c => {
        if (c.id !== convId) return c;
        return { ...c, messages: [...c.messages, errorMessage] };
      }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-zinc-950 text-white">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onSelect={setActiveId}
        onNew={handleNewConversation}
        onDelete={handleDeleteConversation}
        onExport={handleExport}
      />

      <main className="flex flex-col flex-1 min-w-0">
        {/* Model Selector */}
        <div className="p-4 border-b border-zinc-800">
          <ModelSelector selected={selectedModel} onSelect={setSelectedModel} />
        </div>

        {/* Token Stats */}
        <TokenStats conversation={activeConversation} />

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="max-w-4xl mx-auto space-y-6">
            {!activeConversation || activeConversation.messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mb-4">
                  <span className="text-2xl font-bold">M</span>
                </div>
                <h2 className="text-2xl font-bold mb-2">MimoAI Studio</h2>
                <p className="text-zinc-400 max-w-md">
                  Start a conversation with Mimo AI models. Select a model above and type your message below.
                </p>
              </div>
            ) : (
              activeConversation.messages.map(msg => (
                <MessageBubble key={msg.id} message={msg} />
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input */}
        <ChatInput onSend={handleSend} isLoading={isLoading} disabled={!activeId && conversations.length === 0} />
      </main>
    </div>
  );
}
