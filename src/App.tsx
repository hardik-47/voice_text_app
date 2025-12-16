import { useVoiceRecorder } from "./hooks/useVoiceRecorder";
import { TranscriptBox } from "./components/TranscriptBox";
import { Controls } from "./components/Controls";
import "./App.css";

function App() {
  const { isListening, transcript, startRecording, stopRecording, clearTranscript } = useVoiceRecorder();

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