import { createClient, LiveClient, LiveSchema, LiveTranscriptionEvents } from "@deepgram/sdk";

const DEEPGRAM_API_KEY = import.meta.env.VITE_DEEPGRAM_KEY;

/**
 * Configuration for the Deepgram Live Client.
 */
const liveOptions: LiveSchema = {
  model: "nova-2",
  language: "en-US",
  smart_format: true,
  interim_results: false, // Set to true if you want partial results while speaking
};

export class DeepgramService {
  private client: LiveClient | null = null;
  private apiKey: string;

  constructor() {
    if (!DEEPGRAM_API_KEY) {
      throw new Error("Deepgram API Key is missing in environment variables.");
    }
    this.apiKey = DEEPGRAM_API_KEY;
  }

  /**
   * Establishes a WebSocket connection to Deepgram.
   * @param onTranscriptCallback - Function to call when text is received.
   */
  public connect(onTranscriptCallback: (text: string) => void): LiveClient {
    const deepgram = createClient(this.apiKey);
    this.client = deepgram.listen.live(liveOptions);

    this.client.on(LiveTranscriptionEvents.Transcript, (data) => {
      const sentence = data.channel.alternatives[0]?.transcript;
      if (sentence && sentence.trim().length > 0) {
        onTranscriptCallback(sentence);
      }
    });

    this.client.on(LiveTranscriptionEvents.Error, (err) => {
      console.error("Deepgram Error:", err);
    });

    return this.client;
  }

  /**
   * Closes the WebSocket connection cleanly.
   */
  public disconnect() {
    if (this.client) {
      this.client.finish();
      this.client = null;
    }
  }

  /**
   * Returns the current connection state of the client.
   * 0 = CONNECTING, 1 = OPEN, 2 = CLOSING, 3 = CLOSED
   */
  public getReadyState(): number {
    return this.client ? this.client.getReadyState() : 3;
  }
}