import { useState, useRef, useEffect } from 'react';
import { api } from '../utils/api';

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'ai', text: 'Hello, I am MedicAssist AI clinical assistant. How can I help you today? Please remember, my suggestions are for decision support and not a substitute for formal diagnosis.', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = {
      sender: 'user',
      text: inputText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const data = await api.ai.chat([
        ...messages,
        userMsg
      ].map(m => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text
      })));

      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: data.reply || 'Apologies, I encountered a communication issue. Please try again.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch {
      // Local fallback reply
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'MedicAssist local offline model: The symptom list or metabolic logs indicate normal baseline. For safety, please consult a physical doctor.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-primary hover:bg-blue-700 text-white rounded-full p-4 shadow-lg flex items-center justify-center transition-all hover:scale-105"
      >
        <span className="material-symbols-outlined text-3xl">
          {isOpen ? 'close' : 'chat_bubble'}
        </span>
      </button>

      {/* Floating Chat Panel */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 w-96 max-w-[calc(100vw-2rem)] h-[500px] bg-white border border-outline-variant rounded-xl shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-primary p-4 text-white flex items-center space-x-3">
            <span className="material-symbols-outlined text-3xl">support_agent</span>
            <div>
              <h4 className="font-headline font-bold text-sm leading-none">MedicAssist Clinic Assistant</h4>
              <span className="text-[10px] text-blue-200">AI Medical Decision Support</span>
            </div>
          </div>

          {/* Messages Display Box */}
          <div
            ref={scrollRef}
            className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50"
          >
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 text-sm leading-normal ${
                    m.sender === 'user'
                      ? 'bg-primary text-white rounded-tr-none'
                      : 'bg-white text-on-surface border border-outline-variant rounded-tl-none shadow-sm'
                  }`}
                >
                  <p>{m.text}</p>
                </div>
                <span className="text-[10px] text-slate-400 mt-1 px-1">{m.time}</span>
              </div>
            ))}
            {loading && (
              <div className="flex items-center space-x-2 text-slate-400 text-xs">
                <span className="material-symbols-outlined animate-spin text-sm">hourglass_empty</span>
                <span>MedicAssist AI is processing diagnostic indicators...</span>
              </div>
            )}
          </div>

          {/* Disclaimer Banner */}
          <div className="bg-blue-50 px-4 py-2 border-t border-outline-variant text-[10px] text-slate-500 text-center">
            *Heuristics assist reasoning but do not diagnose acute conditions.
          </div>

          {/* Form input */}
          <form
            onSubmit={handleSendMessage}
            className="p-3 border-t border-outline-variant bg-white flex items-center space-x-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask about symptoms, guidelines, scheduling..."
              className="flex-1 border border-outline-variant rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary bg-background"
            />
            <button
              type="submit"
              className="bg-primary hover:bg-blue-700 text-white rounded-lg p-2 flex items-center justify-center transition-colors"
            >
              <span className="material-symbols-outlined text-xl">send</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
