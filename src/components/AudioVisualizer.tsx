import { useEffect, useRef } from "react";

interface AudioVisualizerProps {
  stream: MediaStream | null;
}

export const AudioVisualizer = ({ stream }: AudioVisualizerProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationController = useRef<number>(0);

  useEffect(() => {
    if (!stream || !canvasRef.current) return;

    // 1. Set up Audio Context
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    
    // 2. Configure Analyser
    analyser.fftSize = 256; // Controls the granularity of the bars
    source.connect(analyser);

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    // 3. Animation Loop
    const draw = () => {
      if (!ctx) return;
      
      animationController.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      // Clear canvas
      ctx.fillStyle = "#f9f9f9"; // Match your app background
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i] / 2;

        // Create a gradient for the bars
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, "#ff4b1f");
        gradient.addColorStop(1, "#1fddff");

        ctx.fillStyle = gradient;
        
        // Draw centered bars
        ctx.fillRect(x, (canvas.height - barHeight) / 2, barWidth, barHeight);

        x += barWidth + 1;
      }
    };

    draw();

    // 4. Cleanup when stream stops
    return () => {
      cancelAnimationFrame(animationController.current);
      audioCtx.close();
    };
  }, [stream]);

  if (!stream) return null;

  return (
    <canvas 
      ref={canvasRef} 
      width={300} 
      height={100} 
      className="visualizer-canvas"
    />
  );
};