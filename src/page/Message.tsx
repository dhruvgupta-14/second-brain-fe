import { useState, useEffect, useRef, useContext } from 'react';
import { Send, Search } from 'lucide-react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Sidebar from '../component/Sidebar';

// --- Chat Service ---
type MessagePayload = {
  senderId: string;
  receiverId: string;
  message: string;
  createdAt?: string;
};

type Handler<T> = (data: T) => void;

const chatService = {
  ws: null as WebSocket | null,
  messageHandlers: [] as Handler<MessagePayload>[],
  typingHandlers: [] as Handler<any>[],
  connectionHandlers: [] as Handler<boolean>[],
  userId: '',

  connect(userId: string, wsUrl = 'ws://localhost:3000') {
    chatService.userId = userId;
    chatService.ws = new WebSocket(wsUrl);

    chatService.ws.onopen = () => {
      chatService.send({ type: 'auth', userId });
      chatService.connectionHandlers.forEach((handler) => handler(true));
    };

    chatService.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'message') {
          chatService.messageHandlers.forEach((handler) =>
            handler({ senderId: data.from, receiverId: chatService.userId, message: data.message, createdAt: data.createdAt })
          );
        } else if (data.type === 'typing') {
          chatService.typingHandlers.forEach((handler) => handler(data));
        }
      } catch (err) {
        console.error('WebSocket error:', err);
      }
    };

    chatService.ws.onclose = () => {
      chatService.connectionHandlers.forEach((handler) => handler(false));
      setTimeout(() => chatService.connect(userId, wsUrl), 3000);
    };

    chatService.ws.onerror = (err) => console.error('WebSocket error:', err);
  },

  send(message: any) {
    if (chatService.ws?.readyState === WebSocket.OPEN) {
      chatService.ws.send(JSON.stringify(message));
    }
  },

  sendMessage(receiverId: string, message: string) {
    chatService.send({ type: 'message', receiverId, message });
  },

  sendTyping(receiverId: string, isTyping: boolean) {
    chatService.send({ type: 'typing', receiverId, isTyping });
  },

  onMessage(handler: Handler<MessagePayload>) {
    chatService.messageHandlers.push(handler);
  },

  onTyping(handler: Handler<any>) {
    chatService.typingHandlers.push(handler);
  },

  onConnection(handler: Handler<boolean>) {
    chatService.connectionHandlers.push(handler);
  },

  disconnect() {
    if (chatService.ws) {
      chatService.ws.close();
      chatService.ws = null;
    }
  }
};

// --- ChatApp Component ---
const ChatApp = () => {
  const apiKey = import.meta.env.VITE_API_KEY;
  const { userId } = useContext(AuthContext);

  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConversation, setActiveConversation] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isExpanded, setIsExpanded] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimer = useRef<any>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const { data } = await axios.get(`${apiKey}/conversation`, { withCredentials: true });
        setConversations(data.data);
        setActiveConversation(data.data[0]);

        chatService.connect(userId);
        chatService.onMessage((message) => {
          if (
            (activeConversation && message.senderId === activeConversation._id) ||
            (activeConversation && message.receiverId === activeConversation._id)
          ) {
            setMessages((prev) => [...prev, message]);
          }
        });
        chatService.onTyping((data) => {
          if (data.senderId === activeConversation?._id) {
            setOtherUserTyping(data.isTyping);
          }
        });
        chatService.onConnection(setIsConnected);
      } catch (err) {
        console.error('Init failed:', err);
      } finally {
        setLoading(false);
      }
    };
    init();
    return () => chatService.disconnect();
  }, []);

  useEffect(() => {
    if (activeConversation) loadMessages(activeConversation._id);
  }, [activeConversation]);

  useEffect(() => scrollToBottom(), [messages]);

  const loadMessages = async (otherUserId: string) => {
    try {
      const res = await axios.get(`${apiKey}/message/${otherUserId}`, { withCredentials: true });
      if (res.data.success) setMessages(res.data.data);
    } catch (err) {
      console.error('Message load error:', err);
    }
  };

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

  const handleSendMessage = () => {
    if (!newMessage.trim() || !activeConversation) return;
    chatService.sendMessage(activeConversation._id, newMessage);
    setMessages((prev) => [...prev, { senderId: userId, receiverId: activeConversation._id, message: newMessage, createdAt: new Date().toISOString() }]);
    setNewMessage('');
    stopTyping();
  };

  const handleTyping = (e: any) => {
    setNewMessage(e.target.value);
    if (!isTyping) {
      setIsTyping(true);
      chatService.sendTyping(activeConversation?._id, true);
    }
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(stopTyping, 1000);
  };

  const stopTyping = () => {
    if (isTyping) {
      setIsTyping(false);
      chatService.sendTyping(activeConversation?._id, false);
    }
  };

  const filteredConversations = conversations.filter((c) =>
    c.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;

  return (
    <div className="h-screen overflow-hidden flex flex-col">
      <Sidebar expanded={isExpanded} setExpanded={setIsExpanded} />

      <header className="fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo and Title Section */}
            <div className="flex items-center gap-4">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
                <img
                  src="/logo.png"
                  alt="Second Brain Logo"
                  className="relative w-12 h-12 rounded-2xl object-cover shadow-lg ring-1 ring-white/20"
                />
              </div>
              <div className="flex flex-col">
                <h1 className="font-bold text-xl bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  Second Brain
                </h1>
                <p className="text-xs text-slate-500 font-medium hidden sm:block">
                  Your personal knowledge hub
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div
        className={`flex-1 transition-all duration-300 ${isExpanded ? 'lg:ml-64' : 'lg:ml-16'} pt-16 pb-16 overflow-hidden`}
      >
        <div className="h-full flex">
          {/* Sidebar */}
          <div className="w-1/3 bg-white border-r border-gray-200 flex flex-col h-full mt-4">
            {/* Header */}
            <div className="p-4 border-b border-gray-200 flex-shrink-0">
              <h1 className="text-xl font-semibold text-gray-800">Messages</h1>
              <div className="flex items-center space-x-2 mt-2">
                <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-sm text-gray-600">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
            </div>

            {/* Search */}
            <div className="p-4 border-b border-gray-200 flex-shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Conversations List - Scrollable */}
            <div className="flex-1 overflow-y-auto">
              {filteredConversations.map((conversation) => (
                <div
                  key={conversation._id}
                  onClick={() => setActiveConversation(conversation)}
                  className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${activeConversation?._id === conversation._id
                      ? 'bg-blue-50 border-l-4 border-l-blue-500'
                      : ''
                    }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      {conversation.avatar?.length === 0 ? (
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                          {conversation.username.charAt(0).toUpperCase()}
                        </div>
                      ) : (
                        <img
                          src={conversation.avatar}
                          className="w-10 h-10 rounded-full flex items-center justify-center"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium text-gray-900 truncate">
                          {conversation.firstName}
                        </h3>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col h-full mt-4">
            {activeConversation ? (
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className="bg-white p-4 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      {activeConversation.avatar?.length === 0 ? (
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                          {activeConversation.username.charAt(0).toUpperCase()}
                        </div>
                      ) : (
                        <img
                          src={activeConversation.avatar}
                          alt="avatar"
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      )}
                    </div>
                    <div>
                      <h2 className="font-semibold text-gray-900">{activeConversation.firstName}</h2>
                    </div>
                  </div>
                </div>

                {/* Chat messages area - Scrollable */}
                <div className="flex-1 bg-gray-50 p-4 space-y-3 overflow-y-auto">
                  {messages.length === 0 ? (
                    <p className="text-center text-sm text-gray-500">No messages yet</p>
                  ) : (
                    messages.map((message) => {
                      const senderId = message.senderId?._id || message.senderId;
                      const isMyMessage = String(senderId) === String(userId);
                      return (
                        <div
                          key={message._id || Math.random()}
                          className={`flex ${isMyMessage ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[80%] px-4 py-2 rounded-2xl ${isMyMessage
                                ? 'bg-blue-500 text-white rounded-br-none'
                                : 'bg-white text-gray-800 rounded-bl-none shadow-sm'
                              }`}
                          >
                            <p className="text-sm break-words">{message.message}</p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <div className="bg-white p-4 border-t border-gray-200 flex-shrink-0">
                  <div className="flex items-center space-x-3">
                    <div className="flex-1 relative">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={handleTyping}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        placeholder="Type a message..."
                        className="w-full px-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <button
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim()}
                      className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center bg-gray-50">
                <div className="text-center">
                  <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Send className="w-12 h-12 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a conversation</h3>
                  <p className="text-gray-600">Choose a conversation from the sidebar to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <footer className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm">
        <div className="text-right text-slate-500 py-2 px-4 text-sm">
          Made by <span className="font-semibold text-purple-600">Dhruv</span> with ❤️
        </div>
      </footer>
    </div>
  );

};

export default ChatApp;
