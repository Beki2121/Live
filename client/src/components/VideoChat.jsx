import React, { useRef, useEffect } from 'react';
import useWebRTC from '../hooks/useWebRTC';
import useSocket from '../hooks/useSocket';
import Controls from './Controls';
import ChatBox from './ChatBox';

const VideoChat = () => {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const { localStream, remoteStream, nextPartner, handleNext } = useWebRTC({ localVideoRef, remoteVideoRef });
  const { connected } = useSocket();

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [localStream, remoteStream]);

  return (
    <div className="videochat-container">
      <div className="videochat-videos">
        <video ref={localVideoRef} autoPlay muted playsInline className="videochat-local" />
        <video ref={remoteVideoRef} autoPlay playsInline className="videochat-remote" />
      </div>
      <Controls onNext={handleNext} />
      <ChatBox />
    </div>
  );
};

export default VideoChat; 