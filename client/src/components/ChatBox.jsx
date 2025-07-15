import React, { useState } from 'react';

const ChatBox = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (input.trim()) {
      setMessages([...messages, { text: input, self: true }]);
      setInput('');
      // TODO: Emit message via socket
    }
  };

  return (
    <div className="chatbox-container">
      <div className="chatbox-messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={msg.self ? 'chatbox-message-self' : 'chatbox-message-other'}>
            {msg.text}
          </div>
        ))}
      </div>
      <form onSubmit={handleSend} className="chatbox-form">
        <input
          className="chatbox-input"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type a message..."
        />
        <button type="submit" className="chatbox-send">Send</button>
      </form>
    </div>
  );
};

export default ChatBox; 