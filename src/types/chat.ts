export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  tokenUsage?: TokenUsage;
  model?: string;
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCost: number;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  model: string;
  createdAt: number;
  updatedAt: number;
  totalTokens: number;
  totalCost: number;
}

export interface ModelConfig {
  id: string;
  name: string;
  description: string;
  maxTokens: number;
  costPer1kInput: number;
  costPer1kOutput: number;
  speed: 'fast' | 'medium' | 'slow';
}

export const AVAILABLE_MODELS: ModelConfig[] = [
  {
    id: 'mimo-v2.5-pro',
    name: 'Mimo v2.5 Pro',
    description: 'Most capable model, best for complex reasoning',
    maxTokens: 32768,
    costPer1kInput: 0.003,
    costPer1kOutput: 0.015,
    speed: 'slow',
  },
  {
    id: 'mimo-v2-flash',
    name: 'Mimo v2 Flash',
    description: 'Fast and efficient, great for most tasks',
    maxTokens: 16384,
    costPer1kInput: 0.001,
    costPer1kOutput: 0.005,
    speed: 'fast',
  },
  {
    id: 'mimo-v1',
    name: 'Mimo v1',
    description: 'Legacy model, good for simple tasks',
    maxTokens: 8192,
    costPer1kInput: 0.0005,
    costPer1kOutput: 0.002,
    speed: 'fast',
  },
  {
    id: 'mimo-v2-code',
    name: 'Mimo v2 Code',
    description: 'Specialized for code generation and analysis',
    maxTokens: 16384,
    costPer1kInput: 0.002,
    costPer1kOutput: 0.008,
    speed: 'medium',
  },
];
