# MimoAI Studio

AI Chat Platform powered by Mimo Models. A modern web application for interacting with Mimo AI models with built-in conversation management, token usage tracking, and export capabilities.

![MimoAI Studio](https://img.shields.io/badge/MimoAI-Studio-blue?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?style=for-the-badge&logo=tailwindcss)

## Features

- **Multi-Model Support** — Choose from Mimo v2.5 Pro, v2 Flash, v2 Code, and v1
- **Conversation History** — All conversations saved to localStorage with full CRUD
- **Token Usage Tracking** — Real-time tracking of input/output tokens and estimated costs
- **Streaming Responses** — Server-Sent Events for real-time AI response streaming
- **Export Conversations** — Export as JSON or Markdown format
- **Dark/Light Theme** — System-aware theme with manual toggle
- **Responsive Design** — Works on desktop, tablet, and mobile
- **Demo Mode** — Works without API key using mock responses

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **API:** Mimo AI API (OpenAI-compatible)
- **Runtime:** Edge Runtime for API routes

## Getting Started

### Prerequisites

- Node.js 18.17 or later
- npm or yarn

### Installation

```bash
git clone https://github.com/yourusername/mimoai-studio.git
cd mimoai-studio
npm install
```

### Environment Setup

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your Mimo API key:

```env
MIMO_API_KEY=your_mimo_api_key_here
MIMO_API_BASE_URL=https://api.mimo.ai/v1
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## API Configuration

The application uses the Mimo AI API which is compatible with the OpenAI chat completions format. You can configure:

- **MIMO_API_KEY** — Your API authentication key
- **MIMO_API_BASE_URL** — API endpoint (default: `https://api.mimo.ai/v1`)
- **Model Selection** — Choose from available models in the UI
- **Temperature** — Control response creativity (default: 0.7)
- **Max Tokens** — Maximum response length (default: 4096)

### Demo Mode

If no API key is configured, the application runs in demo mode with simulated responses. This is useful for:

- Testing the UI without an API key
- Development and debugging
- Evaluating the interface before purchasing API credits

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts      # Chat API proxy with streaming
│   ├── globals.css            # Global styles
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Main chat interface
├── components/
│   ├── ChatInput.tsx          # Message input with Shift+Enter
│   ├── MessageBubble.tsx      # Chat message with markdown
│   ├── ModelSelector.tsx      # Model selection chips
│   ├── Sidebar.tsx            # Conversation list
│   └── TokenStats.tsx         # Token usage display
├── lib/
│   └── utils.ts               # Utility functions
└── types/
    └── chat.ts                # TypeScript type definitions
```

## Deployment

### Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/mimoai-studio)

### Docker

```dockerfile
FROM node:18-alpine AS base
FROM base AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Next.js](https://nextjs.org/) for the amazing framework
- [Tailwind CSS](https://tailwindcss.com/) for utility-first CSS
- [Lucide](https://lucide.dev/) for beautiful icons
- [Mimo AI](https://mimo.ai) for the AI API
