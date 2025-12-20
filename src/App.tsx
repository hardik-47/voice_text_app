import { useVoiceRecorder } from "./hooks/useVoiceRecorder";
import { TranscriptBox } from "./components/TranscriptBox";
import { Controls } from "./components/Controls";
import { AudioVisualizer } from "./components/AudioVisualizer"; // Import it
import "./App.css";

function App() {
  // Grab mediaStream from the hook
  const { 
    isListening, 
    transcript, 
    mediaStream, 
    startRecording, 
    stopRecording, 
    clearTranscript 
  } = useVoiceRecorder();

  const handleCopy = () => {
    navigator.clipboard.writeText(transcript);
    alert("Copied to clipboard!");
  };

  return (
    <div className="container">
      <h1>🎙️ Voice to Text Desktop App</h1>
      
      <div className="status-indicator">
        Status: {isListening ? <span className="live">🔴 Live Recording</span> : "Idle"}
      </div>

      {/* Insert Visualizer Here - Only shows when recording */}
      <div className="visualizer-container" style={{ height: "60px", marginBottom: "20px" }}>
        {isListening && <AudioVisualizer stream={mediaStream} />}
      </div>

      <TranscriptBox text={transcript} />

      <Controls 
        isListening={isListening}
        hasText={!!transcript}
        onStart={startRecording}
        onStop={stopRecording}
        onClear={clearTranscript}
        onCopy={handleCopy}
      />
    </div>
  );
}

export default App;