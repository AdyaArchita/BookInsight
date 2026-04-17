'use client';

import { useState, useRef, useEffect } from 'react';
import api from '@/lib/api';
import { Send, Loader2, User, Bot, ExternalLink, Library } from 'lucide-react';
import Link from 'next/link';

interface Source {
  book_id: number;
  title: string;
}

interface Message {
  role: 'bot' | 'user';
  content: string;
  sources?: Source[];
}

export default function AskAI() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'bot', content: 'Hello! I am your Book Insight Assistant. Ask me anything about the books in our library.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/rag/query/', { query: input });
      const botMsg: Message = { 
        role: 'bot', 
        content: res.data.answer,
        sources: res.data.sources 
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', content: "Sorry, I encountered an error processing your request." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[80vh] pt-4">
      <div className="flex-1 overflow-y-auto space-y-6 px-4 py-6 scrollbar-thin scrollbar-thumb-indigo-500" ref={scrollRef}>
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-4 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.role === 'bot' && (
              <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center shrink-0">
                <Bot size={20} />
              </div>
            )}
            
            <div className={`max-w-[80%] space-y-4`}>
              <div className={`p-4 rounded-2xl ${m.role === 'user' ? 'bg-indigo-600 rounded-tr-none' : 'glass rounded-tl-none'}`}>
                <p className="leading-relaxed whitespace-pre-wrap">{m.content}</p>
              </div>
              
              {m.sources && m.sources.length > 0 && (
                <div className="space-y-2 py-2">
                  <p className="text-xs font-bold uppercase text-gray-500 flex items-center gap-1">
                    <Library size={12} /> Sources Citations
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {m.sources.map((src, idx) => (
                      <Link 
                        key={idx}
                        href={`/books/${src.book_id}`}
                        className="text-xs bg-indigo-900/40 hover:bg-indigo-900/60 border border-indigo-500/30 px-2 py-1 rounded-md flex items-center gap-1"
                      >
                        {src.title} <ExternalLink size={10} />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {m.role === 'user' && (
              <div className="w-10 h-10 rounded-full bg-pink-600 flex items-center justify-center shrink-0">
                <User size={20} />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center">
              <Loader2 className="animate-spin" size={20} />
            </div>
            <div className="glass p-4 rounded-2xl rounded-tl-none italic text-gray-400">
              AI is thinking...
            </div>
          </div>
        )}
      </div>

      <div className="p-4 glass rounded-3xl mt-4 flex items-center gap-4">
        <input 
          type="text" 
          placeholder="Ask a question about any book..."
          className="flex-1 bg-transparent border-none focus:ring-0 p-2 text-lg"
          value={input}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value)}
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && handleSend()}
        />
        <button 
          onClick={handleSend}
          className="p-3 bg-indigo-600 hover:bg-indigo-700 rounded-2xl transition-all disabled:opacity-50"
          disabled={loading || !input.trim()}
        >
          <Send size={24} />
        </button>
      </div>
    </div>
  );
}
