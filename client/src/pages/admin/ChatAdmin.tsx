import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './css/chatAdmin.css';
import { Link } from 'react-router-dom';
import Logout from './Logout';

interface Account {
  id: number;
  img: string;
  nameAccount: string;
  status: number;
}

interface Message {
  rule: number;
  messContent: string;
}

interface Chat {
  idUser: number;
  messList: Message[];
}

const ChatAdmin: React.FC = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [chatContent, setChatContent] = useState<Chat | null>(null);
  const [newMessage, setNewMessage] = useState<string>('');
  const [currentChatUser, setCurrentChatUser] = useState<string>('');
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    // Fetch accounts from the server
    axios.get('http://localhost:5000/accounts')
      .then(response => {
        setAccounts(response.data);
      })
      .catch(error => {
        console.error('Error fetching accounts:', error);
      });

    // Get user ID from URL parameters
    const id = new URLSearchParams(window.location.search).get('id');
    setUserId(id);

    if (id) {
      // Fetch chat data for the specific user
      axios.get(`http://localhost:5000/chats/${id}`)
        .then(response => {
          setChatContent(response.data);
          
          // Set the current chat user's name
          const account = accounts.find(acc => acc.id.toString() === id);
          if (account) {
            setCurrentChatUser(account.nameAccount);
          }
        })
        .catch(error => {
          console.error('Error fetching chat:', error);
        });
    }
  }, [accounts]);

  const renderMessage = (message: Message, index: number) => {
    if (message.rule === 1) {
      return (
        <div className="message-admin" key={index}>
          <div className="message-content-receive">{message.messContent}</div>
        </div>
      );
    } else if (message.rule === 2) {
      return (
        <div className="message-user" key={index}>
          <div className="message-content-send">{message.messContent}</div>
        </div>
      );
    }
  };

  const handleSendMessage = () => {
    if (chatContent && userId) {
      const adminSendMess: Message = {
        rule: 2,
        messContent: newMessage,
      };
      chatContent.messList.push(adminSendMess);

      // Update the chat data in the server
      axios.put(`http://localhost:5000/chats/${userId}`, chatContent)
        .then(() => {
          setChatContent({ ...chatContent });
          setNewMessage('');
        })
        .catch(error => {
          console.error('Error updating chat:', error);
        });
    }
  };

  return (
    <>
     <div className="container-fluid">
        <div className="row flex-nowrap">
          <div className="col-auto col-md-3 col-xl-2 px-sm-2 px-0 bg-dark" id="sidebar">
          <Link to="/admin-dashboard" className='linkk'>Doanh thu</Link><br />
            <Link to="/admin-product" className="linkk">Sản phẩm</Link><br />
            <Link to="/admin-category" className="linkk">Danh mục</Link><br />
            <Link to="/admin-user" className="linkk">Tài khoản</Link><br />
            <Link to="/admin-orders" className="linkk">Đơn hàng</Link><br />
            <Link to="/admin-chat" className="linkk">Chat</Link><br />
            <br /><br /><br />
          <Logout/>
          </div>
          <div className="col py-3">
            <h1>Chat Admin</h1>
    <div className="chat-admin-content">
      <section className="chat-list" id="chatList">
        {accounts.map((account) =>
          account.status !== 2 ? (
            <a href={`/admin-chat?id=${account.id}`} key={account.id}>
              <div className="chat-list-item">
                <img src={account.img} alt="" />
                <p>{account.nameAccount}</p>
              </div>
            </a>
          ) : null
        )}
      </section>
      <section className="chat-container" id="chatContainer">
        <h2 className="chat-header">Chatting with: {currentChatUser}</h2>
        <div className="chat-messages">
          {chatContent && chatContent.messList.map((message, index) => renderMessage(message, index))}
        </div>
        <div className="chat-input-send">
          <input
            type="text"
            id="chatInputMessage"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          />
          <button id="chatSubmitMessage" onClick={handleSendMessage}>
            Send
          </button>
        </div>
      </section>
    </div>
    </div>
    </div>
    </div>
    </>
  );
};

export default ChatAdmin;
