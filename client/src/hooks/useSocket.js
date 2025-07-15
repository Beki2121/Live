import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

let socket;

const useSocket = () => {
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!socket) {
      socket = io('http://localhost:5000');
    }
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    return () => {
      socket.off('connect');
      socket.off('disconnect');
    };
  }, []);

  return { socket, connected };
};

export default useSocket; 