interface TranscriptBoxProps {
  text: string;
}

export const TranscriptBox = ({ text }: TranscriptBoxProps) => {
  return (
    <div className="transcript-box">
      {text || <span style={{ color: "#aaa" }}>Start speaking to see text here...</span>}
    </div>
  );
};