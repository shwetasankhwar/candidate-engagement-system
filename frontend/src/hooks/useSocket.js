import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import useStore from '../store/useStore';

const useSocket = () => {
  const addToast = useStore((state) => state.addToast);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const s = io();
    setSocket(s);

    s.on('connect', () => {
      console.log('Connected to socket server');
    });

    s.on('candidate.registered', (payload) => {
      addToast(`New candidate registered: ${payload.name || payload.candidateId}`, 'success');
    });

    s.on('followup.sent', (payload) => {
      addToast(`AI Follow-up sent to ${payload.name}`, 'info');
    });

    s.on('candidate.responded', (payload) => {
      addToast(`Response received from ${payload.name}`, 'success');
    });

    return () => {
      s.disconnect();
    };
  }, [addToast]);

  return socket;
};

export default useSocket;
