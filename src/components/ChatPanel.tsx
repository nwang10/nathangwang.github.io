import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { matchIntent, getQuickReplies } from '../lib/intent';
import kbData from '../data/kb.json';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
  followUp?: string[];
}

interface ChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const greeting = kbData.greetings[Math.floor(Math.random() * kbData.greetings.length)];

      setTimeout(() => {
        addAssistantMessage(greeting, getQuickReplies());
      }, 400);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  const addAssistantMessage = (text: string, followUp?: string[]) => {
    setIsTyping(true);

    // Long enough to read as a reply, short enough not to wait for.
    const typingDelay = Math.min(300 + text.length * 2, 900);

    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        {
          id: crypto.randomUUID(),
          text,
          sender: 'assistant',
          followUp
        }
      ]);
      setIsTyping(false);
    }, typingDelay);
  };

  const handleSendMessage = (text: string) => {
    if (!text.trim()) return;

    // Add user message
    setMessages(prev => [
      ...prev,
      {
        id: crypto.randomUUID(),
        text,
        sender: 'user'
      }
    ]);

    setInput('');

    // Get AI response
    const response = matchIntent(text);
    addAssistantMessage(response.response, response.followUp);
  };

  const lastMessage = messages[messages.length - 1];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="chat"
          role="dialog"
          aria-label="Ask about Nathan"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        >
          <div className="chat-head">
            <h3>Ask about Nathan</h3>
            <button type="button" onClick={onClose}>
              Close
            </button>
          </div>

          <div className="chat-log" aria-live="polite">
            {messages.map((message) => (
              <div key={message.id} className={`bubble is-${message.sender}`}>
                {message.text.split('```').map((part, i) => {
                  if (i % 2 === 1) {
                    // The first line of a fenced block is its language.
                    return (
                      <pre key={i}>
                        <code>{part.split('\n').slice(1).join('\n')}</code>
                      </pre>
                    );
                  }
                  return part
                    .split(/(\*\*.*?\*\*)/)
                    .map((segment, j) =>
                      segment.startsWith('**') ? <strong key={`${i}-${j}`}>{segment.slice(2, -2)}</strong> : <span key={`${i}-${j}`}>{segment}</span>
                    );
                })}
              </div>
            ))}

            {isTyping && <div className="bubble is-assistant">Typing…</div>}

            {lastMessage?.followUp && !isTyping && (
              <div className="chips">
                {lastMessage.followUp.map((chip) => (
                  <button key={chip} type="button" onClick={() => handleSendMessage(chip)}>
                    {chip}
                  </button>
                ))}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            className="chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(input);
            }}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Projects, internships, UFOs"
              aria-label="Your question"
            />
            <button type="submit" className="button" disabled={!input.trim()}>
              Send
            </button>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
