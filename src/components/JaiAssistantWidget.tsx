'use client';

import { useState, useRef, useEffect } from 'react';
import { Bot, MessageSquare, X, Send, Sparkles, Phone, MessageCircle, Clock, MapPin, ChevronDown } from 'lucide-react';
import { OUTLETS, OPENING_HOURS } from '@/config/business';

interface Message {
  id: string;
  sender: 'user' | 'jai';
  text: string;
}

const QUICK_PROMPTS = [
  'What lubricants do you sell?',
  'Price of Castrol Activ 4T 1L?',
  'Which MRF tyres are available?',
  'Where are your outlets?',
  'What are your opening hours?',
];

export default function JaiAssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'jai',
      text: 'Namaste! I am Jai, your catalogue assistant for Jai Ambe Traders & Jai Bhawani Agencies. Ask me about products, latest prices, pack sizes, tyre dimensions, or store locations.',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputText;
    if (!query.trim() || loading) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query.trim(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setLoading(true);

    try {
      const res = await fetch('/api/public/jai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query.trim() }),
      });

      const data = await res.json();

      const aiMsg: Message = {
        id: `jai-${Date.now()}`,
        sender: 'jai',
        text: data.reply || data.error || 'Sorry, I could not process your query right now.',
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `jai-${Date.now()}`,
          sender: 'jai',
          text: 'Network connection issue. Please check your connection or browse our price list at /prices.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', bottom: '1.25rem', right: '1.25rem', zIndex: 50 }}>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          id="open-jai-chat-btn"
          className="btn btn-accent"
          style={{
            borderRadius: '9999px',
            padding: '0.75rem 1.25rem',
            boxShadow: '0 8px 25px rgba(217, 119, 6, 0.45)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 800,
            fontSize: '0.95rem',
            border: '2px solid #fef3c7',
          }}
        >
          <Bot size={22} />
          <span>Ask Jai AI</span>
        </button>
      )}

      {/* Chat Window Modal */}
      {isOpen && (
        <div
          className="card animate-fade-in"
          style={{
            width: 'calc(100vw - 2rem)',
            maxWidth: '380px',
            height: '520px',
            maxHeight: '85vh',
            display: 'flex',
            flexDirection: 'column',
            padding: 0,
            overflow: 'hidden',
            boxShadow: 'var(--shadow-hover)',
            border: '2px solid var(--accent)',
            backgroundColor: '#ffffff',
          }}
        >
          {/* Chat Header */}
          <div
            style={{
              backgroundColor: 'var(--primary)',
              color: '#ffffff',
              padding: '0.9rem 1rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <div
                style={{
                  backgroundColor: 'var(--accent)',
                  color: '#ffffff',
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Bot size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 800, lineHeight: 1.2 }}>Jai Assistant</h3>
                <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Grounded in Verified Catalogue</span>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              id="close-jai-chat-btn"
              style={{ color: '#cbd5e1', padding: '0.25rem' }}
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages Area */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              backgroundColor: '#f8fafc',
            }}
          >
            {messages.map((m) => (
              <div
                key={m.id}
                style={{
                  alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  backgroundColor: m.sender === 'user' ? 'var(--primary)' : '#ffffff',
                  color: m.sender === 'user' ? '#ffffff' : 'var(--text-main)',
                  padding: '0.75rem 0.9rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.85rem',
                  lineHeight: 1.45,
                  boxShadow: 'var(--shadow-sm)',
                  border: m.sender === 'jai' ? '1px solid var(--border-color)' : 'none',
                  whiteSpace: 'pre-line',
                }}
              >
                {m.text}
              </div>
            ))}

            {loading && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: '#ffffff',
                  color: 'var(--text-muted)',
                  padding: '0.6rem 0.85rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.8rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  border: '1px solid var(--border-color)',
                }}
              >
                <Sparkles size={14} className="animate-spin" color="var(--accent)" />
                Jai is checking catalogue...
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Carousel */}
          <div
            style={{
              padding: '0.5rem 0.75rem',
              backgroundColor: '#ffffff',
              borderTop: '1px solid var(--border-color)',
              overflowX: 'auto',
              display: 'flex',
              gap: '0.4rem',
              whiteSpace: 'nowrap',
            }}
          >
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => handleSendMessage(prompt)}
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  backgroundColor: 'var(--bg-card-muted)',
                  color: 'var(--primary)',
                  padding: '0.35rem 0.65rem',
                  borderRadius: '9999px',
                  border: '1px solid var(--border-color)',
                  flexShrink: 0,
                }}
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            style={{
              display: 'flex',
              padding: '0.75rem',
              backgroundColor: '#ffffff',
              borderTop: '1px solid var(--border-color)',
              gap: '0.5rem',
            }}
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask about tyre sizes, oil prices..."
              style={{
                flex: 1,
                height: '42px',
                padding: '0 0.75rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                fontSize: '0.85rem',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              className="btn btn-accent"
              style={{
                width: '42px',
                height: '42px',
                padding: 0,
                minHeight: 'auto',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
