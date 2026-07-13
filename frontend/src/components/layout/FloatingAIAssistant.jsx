import React, { useState, useEffect, useRef } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { travelAPI } from '../../services/api';

export default function FloatingAIAssistant() {
  const [isOpen, setIsOpen] = useState(() => {
    return sessionStorage.getItem('ai_chat_open') === 'true';
  });

  const [messages, setMessages] = useState(() => {
    try {
      const saved = sessionStorage.getItem('ai_chat_messages');
      return saved ? JSON.parse(saved) : [
        { text: "Hey traveler! I'm your AI Travel Assistant. Ask me anything about destinations, bookings, itineraries, or say 'find hotels in Kyoto' to start!", sender: 'ai' }
      ];
    } catch {
      return [
        { text: "Hey traveler! I'm your AI Travel Assistant. Ask me anything about destinations, bookings, itineraries, or say 'find hotels in Kyoto' to start!", sender: 'ai' }
      ];
    }
  });

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    sessionStorage.setItem('ai_chat_open', isOpen);
  }, [isOpen]);

  useEffect(() => {
    sessionStorage.setItem('ai_chat_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    const userMsg = input.trim();
    if (!userMsg || loading) return;

    setMessages((prev) => [...prev, { text: userMsg, sender: 'user' }]);
    setInput('');
    setLoading(true);

    try {
      const res = await travelAPI.chatWithAI(userMsg);
      const aiResponse = res.data?.response || res.data?.error || "I'm having trouble connecting to the travel guide. Please try again.";
      setMessages((prev) => [...prev, { text: aiResponse, sender: 'ai' }]);
    } catch (err) {
      console.error('AI chat error:', err);
      setMessages((prev) => [
        ...prev,
        { text: "AI service is temporarily offline. Please ensure the backend and ML services are running.", sender: 'ai' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    if (window.confirm('Clear chat history?')) {
      const initialMsg = { text: "Hey traveler! I'm your AI Travel Assistant. Ask me anything about destinations, bookings, itineraries, or say 'find hotels in Kyoto' to start!", sender: 'ai' };
      setMessages([initialMsg]);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <div className="fixed bottom-24 lg:bottom-8 right-6 lg:right-8 z-50">
        <motion.button
          onClick={() => setIsOpen(prev => !prev)}
          className="w-14 h-14 rounded-full bg-gradient-to-br from-teal-600 via-emerald-600 to-cyan-600 text-white flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-transform relative focus:outline-none focus:ring-4 focus:ring-teal-500/30"
          whileHover={{ rotate: 15 }}
        >
          <span className="material-symbols-outlined text-2xl">
            {isOpen ? 'close' : 'smart_toy'}
          </span>
          {/* Subtle notification dot if chat was closed and has only welcome message */}
          {!isOpen && messages.length <= 1 && (
            <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-error rounded-full border-2 border-white dark:border-slate-900 animate-pulse" />
          )}
        </motion.button>
      </div>

      {/* Slide-in Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full sm:w-[440px] bg-white dark:bg-slate-900 shadow-2xl z-50 flex flex-col border-l border-outline-variant/10"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-teal-600 via-emerald-600 to-cyan-600 text-white flex items-center justify-between shadow-md">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-xl">smart_toy</span>
                <div>
                  <h3 className="font-black text-sm tracking-tight">AI Travel Assistant</h3>
                  <p className="text-[10px] text-white/80">Always active · Gemini-powered</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleClear}
                  className="p-1.5 rounded-full hover:bg-white/10 text-white transition-colors"
                  title="Clear chat"
                  type="button"
                >
                  <span className="material-symbols-outlined text-lg">delete_sweep</span>
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-full hover:bg-white/10 text-white transition-colors"
                  type="button"
                >
                  <span className="material-symbols-outlined text-xl">close</span>
                </button>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-primary text-white rounded-tr-none shadow-md'
                        : 'bg-surface-container-low dark:bg-slate-800 text-on-surface rounded-tl-none border border-outline-variant/10'
                    }`}
                  >
                    {msg.sender === 'user' ? (
                      <p className="whitespace-pre-wrap font-medium">{msg.text}</p>
                    ) : (
                      <div className="prose prose-sm dark:prose-invert prose-p:leading-relaxed prose-pre:bg-slate-950 prose-pre:text-slate-100 max-w-none">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Typing/Loading Indicator */}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-surface-container-low dark:bg-slate-800 p-3.5 rounded-2xl rounded-tl-none border border-outline-variant/10 flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions */}
            {messages.length === 1 && (
              <div className="px-4 py-2 flex flex-wrap gap-1.5 border-t border-outline-variant/10 bg-surface-container-lowest dark:bg-slate-950">
                {[
                  'What are the top sights in Rome?',
                  'Find hotels in Paris',
                  'Suggest some packing tips',
                ].map((txt) => (
                  <button
                    key={txt}
                    type="button"
                    onClick={() => {
                      setInput(txt);
                      setTimeout(() => {
                        const btn = document.getElementById('chat-submit-btn');
                        btn?.click();
                      }, 50);
                    }}
                    className="text-[11px] font-bold text-teal-600 dark:text-teal-400 bg-teal-500/10 hover:bg-teal-500/20 px-3 py-1.5 rounded-full transition-colors text-left"
                  >
                    {txt}
                  </button>
                ))}
              </div>
            )}

            {/* Input Form */}
            <form
              onSubmit={handleSend}
              className="p-4 border-t border-outline-variant/15 flex gap-2 bg-surface dark:bg-slate-900"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about travel guides, stays..."
                disabled={loading}
                className="flex-1 bg-surface-container-low dark:bg-slate-800 text-on-surface border border-outline-variant/20 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary disabled:opacity-50"
              />
              <button
                id="chat-submit-btn"
                type="submit"
                disabled={!input.trim() || loading}
                className="bg-primary hover:bg-primary-container text-white w-11 h-11 rounded-xl flex items-center justify-center transition-all transform active:scale-95 disabled:opacity-50"
              >
                <span className="material-symbols-outlined">send</span>
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
