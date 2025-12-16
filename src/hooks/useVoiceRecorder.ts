import { useState, useRef, useCallback } from "react";
import { DeepgramService } from "../services/deepgramService";

export const useVoiceRecorder = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const deepgramServiceRef = useRef<DeepgramService>(new DeepgramService());

  const startRecording = useCallback(async () => {
    try {
      // 1. Get Microphone Stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // 2. Connect to Deepgram Service
      const connection = deepgramServiceRef.current.connect((newText) => {
        setTranscript((prev) => `${prev} ${newText}`);
      });

      // 3. Setup MediaRecorder to stream audio chunks
      const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      
      // Wait for Deepgram connection to open before sending data
      connection.on("open", () => {
        mediaRecorder.addEventListener("dataavailable", (event) => {
            // Only send data if connection is OPEN (readyState === 1)
            if (event.data.size > 0 && deepgramServiceRef.current.getReadyState() === 1) {
              connection.send(event.data);
            }
        });
        mediaRecorder.start(250); // Slice audio into 250ms chunks
      });

      mediaRecorderRef.current = mediaRecorder;
      setIsListening(true);

    } catch (error) {
      console.error("Failed to start recording:", error);
      alert("Error accessing microphone or API.");
    }
  }, []);

  const stopRecording = useCallback(() => {
    // 1. Stop Hardware
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
    }

    // 2. Stop Service
    deepgramServiceRef.current.disconnect();

    setIsListening(false);
  }, []);

  const clearTranscript = useCallback(() => {
    setTranscript("");
  }, []);

  return {
    isListening,
    transcript,
    startRecording,
    stopRecording,
    clearTranscript,
  };
};