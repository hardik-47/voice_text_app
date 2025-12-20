import { useState, useRef, useCallback } from "react";
import { DeepgramService } from "../services/deepgramService";

export const useVoiceRecorder = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  // New state to hold the raw audio stream
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null); 

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const deepgramServiceRef = useRef<DeepgramService>(new DeepgramService());

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Save the stream to state so the Visualizer can use it
      setMediaStream(stream); 

      const connection = deepgramServiceRef.current.connect((newText) => {
        setTranscript((prev) => `${prev} ${newText}`);
      });

      const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      
      connection.on("open", () => {
        mediaRecorder.addEventListener("dataavailable", (event) => {
            if (event.data.size > 0 && deepgramServiceRef.current.getReadyState() === 1) {
              connection.send(event.data);
            }
        });
        mediaRecorder.start(250);
      });

      mediaRecorderRef.current = mediaRecorder;
      setIsListening(true);

    } catch (error) {
      console.error("Failed to start recording:", error);
      alert("Error accessing microphone.");
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
    }
    deepgramServiceRef.current.disconnect();
    
    // Clear the stream to stop the visualizer
    setMediaStream(null); 
    setIsListening(false);
  }, []);

  const clearTranscript = useCallback(() => {
    setTranscript("");
  }, []);

  return {
    isListening,
    transcript,
    mediaStream, // <--- Expose this
    startRecording,
    stopRecording,
    clearTranscript,
  };
};