import React, { useState, useEffect } from 'react';
import axios from 'axios';
import "../../css/chat.css";

interface Message {
  rule: number;  // 1 for user message, 2 for admin message
  messContent: string;
}

interface Chat {
  idUser: string;
  messList: Message[];
}

export default function Chat() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState<string>('');
  const [userId, setUserId] = useState<string | null>(null);

  // Toggle chat widget visibility
  const toggleChat = () => {
    setIsChatOpen(prev => !prev);
    if (!isChatOpen && userId) {
      fetchMessages(userId); // Fetch messages when opening the chat
    }
  };

  // Fetch chat data for the current user ID
  const fetchMessages = async (id: string) => {
    try {
      const response = await axios.get(`http://localhost:5000/chats/${id}`);
      const chat: Chat = response.data;
      setMessages(chat.messList);
    } catch (error) {
      console.error('Error fetching chat data:', error);
    }
  };

  // Handle sending a new message
  const handleSendMessage = async () => {
    if (newMessage.trim() && userId) {
      const userMessage: Message = {
        rule: 1,  // User's message
        messContent: newMessage,
      };

      try {
        const updatedMessages = [...messages, userMessage];
        setMessages(updatedMessages);
        setNewMessage('');

        // Update the messages for the user ID
        await axios.put(`http://localhost:5000/chats/${userId}`, { messList: updatedMessages });
      } catch (error) {
        console.error('Error sending message:', error);
      }
    }
  };

  // Fetch user ID with status = 1 and fetch chat messages
  const initializeChat = async () => {
    try {
      const response = await axios.get('http://localhost:5000/accounts');
      const accounts = response.data;
      const activeAccount = accounts.find((acc: { status: number; }) => acc.status === 1);

      if (activeAccount) {
        setUserId(activeAccount.id);
        fetchMessages(activeAccount.id); // Fetch messages for the obtained ID
      }
    } catch (error) {
      console.error('Error fetching accounts:', error);
    }
  };

  useEffect(() => {
    initializeChat();
  }, []);

  const renderMessage = (message: Message, index: number) => {
    return (
      <div className={message.rule === 2 ? 'recei-container' : 'send-container'} key={index}>
        <div className={message.rule === 2 ? 'mess-recei' : 'mess-send'}>
          {message.messContent}
        </div>
      </div>
    );
  };

  return (
    <div className="chat-widget">
      <div className="chat-toggle-button" onClick={toggleChat}>
        <i className="fa-brands fa-facebook-messenger" />
      </div>
      {isChatOpen && (
        <div className="chat-container">
          <div className="chat-header">
            <h2>Hỗ trợ khách hàng</h2>
            <button className="close-chat" onClick={toggleChat}>&times;</button>
          </div>
          <div className="chat-content" id="chatList">
            {messages.map((message, index) => renderMessage(message, index))}
          </div>
          <div className="input-send">
            <input
              type="text"
              id="inputMess"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Nhập tin nhắn..."
            />
            <button id="submitMess" onClick={handleSendMessage}>
              Gửi
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
