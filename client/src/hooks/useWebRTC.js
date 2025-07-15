import { useState, useEffect, useRef } from 'react';
import useSocket from './useSocket';

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    // Add TURN servers for production
  ],
};

const useWebRTC = ({ localVideoRef, remoteVideoRef }) => {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [nextPartner, setNextPartner] = useState(null);
  const pcRef = useRef(null);
  const { socket } = useSocket();
  const partnerIdRef = useRef(null);

  // Setup local media
  useEffect(() => {
    async function startMedia() {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setLocalStream(stream);
    }
    startMedia();
  }, []);

  // Handle matchmaking and peer connection
  useEffect(() => {
    if (!socket || !localStream) return;
    socket.emit('join_queue');

    const handleMatched = async ({ partnerId }) => {
      setNextPartner(partnerId);
      partnerIdRef.current = partnerId;
      // Always close previous connection
      if (pcRef.current) {
        pcRef.current.close();
        pcRef.current = null;
      }
      // Create new RTCPeerConnection
      const pc = new RTCPeerConnection(ICE_SERVERS);
      pcRef.current = pc;
      // Add local tracks
      localStream.getTracks().forEach(track => pc.addTrack(track, localStream));
      // Handle remote stream
      pc.ontrack = (event) => {
        const [stream] = event.streams;
        setRemoteStream(stream);
      };
      // ICE candidate
      pc.onicecandidate = (event) => {
        if (event.candidate && partnerIdRef.current) {
          socket.emit('signal', { to: partnerIdRef.current, data: { type: 'ice', candidate: event.candidate } });
        }
      };
      // Decide offerer: lower socket id (string compare)
      if (socket.id && partnerId && socket.id < partnerId) {
        // I'm the offerer
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('signal', { to: partnerId, data: { type: 'offer', sdp: offer } });
      }
    };

    const handlePartnerLeft = () => {
      setRemoteStream(null);
      if (pcRef.current) {
        pcRef.current.close();
        pcRef.current = null;
      }
      partnerIdRef.current = null;
    };

    const handleSignal = async ({ from, data }) => {
      if (!pcRef.current) return;
      if (data.type === 'offer') {
        await pcRef.current.setRemoteDescription(new RTCSessionDescription(data.sdp));
        const answer = await pcRef.current.createAnswer();
        await pcRef.current.setLocalDescription(answer);
        socket.emit('signal', { to: from, data: { type: 'answer', sdp: answer } });
      } else if (data.type === 'answer') {
        await pcRef.current.setRemoteDescription(new RTCSessionDescription(data.sdp));
      } else if (data.type === 'ice' && data.candidate) {
        try {
          await pcRef.current.addIceCandidate(new RTCIceCandidate(data.candidate));
        } catch (e) {
          // Ignore duplicate or failed candidates
        }
      }
    };

    socket.on('matched', handleMatched);
    socket.on('partner_left', handlePartnerLeft);
    socket.on('signal', handleSignal);

    return () => {
      socket.off('matched', handleMatched);
      socket.off('partner_left', handlePartnerLeft);
      socket.off('signal', handleSignal);
    };
  }, [socket, localStream]);

  const handleNext = () => {
    socket.emit('next');
    setRemoteStream(null);
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    partnerIdRef.current = null;
  };

  return { localStream, remoteStream, nextPartner, handleNext };
};

export default useWebRTC; 