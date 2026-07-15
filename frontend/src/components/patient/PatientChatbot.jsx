import { useState, useRef, useEffect } from 'react';
import Card from '../ui/Card';

export default function PatientChatbot() {
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello John! I'm your MedicAssist AI Support. How can I help you today?", isBot: true }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    const newMsg = { id: Date.now(), text: input, isBot: false };
    setMessages(prev => [...prev, newMsg]);
    setInput('');
    setIsTyping(true);
    
    // Simulate bot response
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        text: "I've noted your query. A support agent or our clinical team will review this shortly. If it's an emergency, please use the Emergency Alert tab.", 
        isBot: true 
      }]);
    }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-140px)] flex flex-col animate-fade-in">
      <Card className="flex-1 flex flex-col p-0 overflow-hidden shadow-clinical">
        {/* Header */}
        <div className="p-4 border-b border-outline-variant/20 bg-primary-container/20 flex items-center gap-4">
          <div className="h-12 w-12 bg-primary text-white rounded-xl flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-2xl">smart_toy</span>
          </div>
          <div>
            <h2 className="font-headline font-bold text-lg text-on-surface">AI Support Assistant</h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-health-green animate-pulse"></span>
              <p className="text-xs font-bold text-health-green">Online</p>
            </div>
          </div>
        </div>
        
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-slate-50/50">
          {messages.map((msg, index) => (
            <div key={msg.id} className={`flex ${msg.isBot ? 'justify-start' : 'justify-end'} animate-slide-up`} style={{ animationDelay: `${index * 50}ms` }}>
              <div className={`flex gap-3 max-w-[85%] md:max-w-[70%] ${msg.isBot ? 'flex-row' : 'flex-row-reverse'}`}>
                
                {/* Avatar */}
                <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${msg.isBot ? 'bg-primary text-white' : 'bg-tertiary text-white'}`}>
                  <span className="material-symbols-outlined text-[16px]">{msg.isBot ? 'smart_toy' : 'person'}</span>
                </div>

                {/* Message Bubble */}
                <div className={`p-3.5 rounded-2xl shadow-sm ${
                  msg.isBot 
                    ? 'bg-white border border-outline-variant/20 text-on-surface rounded-tl-sm' 
                    : 'bg-primary text-white rounded-tr-sm'
                }`}>
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
             <div className="flex justify-start animate-fade-in">
                <div className="flex gap-3 max-w-[85%] md:max-w-[70%] flex-row">
                  <div className="h-8 w-8 rounded-full flex items-center justify-center shrink-0 bg-primary text-white">
                    <span className="material-symbols-outlined text-[16px]">smart_toy</span>
                  </div>
                  <div className="p-4 rounded-2xl shadow-sm bg-white border border-outline-variant/20 rounded-tl-sm flex items-center gap-1">
                     <span className="w-2 h-2 bg-outline/40 rounded-full animate-bounce"></span>
                     <span className="w-2 h-2 bg-outline/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                     <span className="w-2 h-2 bg-outline/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-outline-variant/20">
          <form onSubmit={handleSend} className="flex gap-2 relative max-w-3xl mx-auto">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message to AI Support..." 
              className="flex-1 bg-surface-container-lowest border border-outline-variant rounded-full py-3.5 pl-6 pr-14 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner"
            />
            <button 
              type="submit"
              disabled={!input.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 bg-primary text-white rounded-full flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:hover:bg-primary"
            >
              <span className="material-symbols-outlined text-[20px]">send</span>
            </button>
          </form>
          <p className="text-center text-[10px] text-outline mt-2">AI-generated responses. In case of emergency, please call 911 or use the Emergency Alert tab.</p>
        </div>
      </Card>
    </div>
  );
}
