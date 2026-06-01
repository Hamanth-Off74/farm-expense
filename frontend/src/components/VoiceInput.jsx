import React, { useState } from 'react';
import { Mic, MicOff } from 'lucide-react';

export default function VoiceInput({ onTranscript, placeholder, value, onChange, className = "" }) {
    const [isListening, setIsListening] = useState(false);

    const startRecording = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert("Voice search is not supported in this browser.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'en-IN';
        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            if (onTranscript) {
                onTranscript(transcript);
            } else if (onChange) {
                onChange({ target: { value: transcript } });
            }
        };
        recognition.onerror = () => setIsListening(false);
        recognition.start();
    };

    return (
        <div className={`relative flex-1 ${className}`}>
            <input
                type={onChange ? "text" : "text"} // Fallback
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                className={`w-full pl-4 pr-12 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-prime outline-none transition-shadow ${className}`}
            />
            <button
                type="button"
                onClick={startRecording}
                className={`absolute inset-y-0 right-0 pr-3 flex items-center transition-colors ${isListening ? 'text-red-500 animate-pulse' : 'text-gray-400 hover:text-prime'}`}
                title="Voice Search"
            >
                {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
        </div>
    );
}
