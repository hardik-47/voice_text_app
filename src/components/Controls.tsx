interface ControlsProps {
  isListening: boolean;
  hasText: boolean;
  onStart: () => void;
  onStop: () => void;
  onClear: () => void;
  onCopy: () => void;
}

export const Controls = ({ isListening, hasText, onStart, onStop, onClear, onCopy }: ControlsProps) => {
  return (
    <div className="button-group">
      <button 
        onClick={isListening ? onStop : onStart}
        className={isListening ? "btn-stop" : "btn-start"}
      >
        {isListening ? "Stop Listening" : "Start Listening"}
      </button>

      <button onClick={onCopy} disabled={!hasText} className="btn-secondary">
        Copy Text
      </button>
      
      <button onClick={onClear} disabled={!hasText} className="btn-secondary">
        Clear
      </button>
    </div>
  );
};