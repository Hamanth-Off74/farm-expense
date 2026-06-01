import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function VoiceAssistant() {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [response, setResponse] = useState('');
    const [showAssistant, setShowAssistant] = useState(false);
    const navigate = useNavigate();

    const speak = (message) => {
        const SpeechSynthesisUtterance = window.SpeechSynthesisUtterance || window.webkitSpeechSynthesisUtterance;
        if (!window.speechSynthesis) return;

        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(message);
        utterance.lang = 'en-IN';
        utterance.rate = 1.0;
        window.speechSynthesis.speak(utterance);
        setResponse(message);
    };

    const handleCommand = async (command) => {
        const cmd = command.toLowerCase();

        if (cmd.includes('expense') || cmd.includes('kharcha')) {
            if (cmd.includes('add') || cmd.includes('plus')) {
                speak("Opening add expense form.");
                navigate('/expenses?action=add');
            } else {
                speak("Navigating to expenses page.");
                navigate('/expenses');
            }
        }
        else if (cmd.includes('income') || cmd.includes('kamayi')) {
            speak("Navigating to incomes page.");
            navigate('/incomes');
        }
        else if (cmd.includes('dashboard') || cmd.includes('home')) {
            speak("Going to dashboard.");
            navigate('/');
        }
        else if (cmd.includes('price') || cmd.includes('bhaav') || cmd.includes('rate')) {
            speak("Checking latest mandi prices.");
            navigate('/daily-prices');
        }
        else if (cmd.includes('total') || cmd.includes('summary')) {
            try {
                const res = await api.get('/dashboard/summary');
                const data = res.data.data;
                const msg = `Your total income is ₹${data.totalIncome} and total expenses are ₹${data.totalExpenses}. Your net profit is ₹${data.profitLoss}.`;
                speak(msg);
            } catch (err) {
                speak("I'm sorry, I couldn't fetch your summary right now.");
            }
        }
        else {
            speak("I heard: " + command + ". try saying 'Go to expenses' or 'What is my total income?'");
        }
    };

    const startAssistant = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert("Voice search is not supported in this browser.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'en-IN';
        recognition.onstart = () => {
            setIsListening(true);
            setTranscript('Listening...');
        };
        recognition.onend = () => setIsListening(false);
        recognition.onresult = (event) => {
            const result = event.results[0][0].transcript;
            setTranscript(result);
            handleCommand(result);
        };
        recognition.onerror = () => setIsListening(false);
        recognition.start();
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
            {showAssistant && (
                <div className="bg-white rounded-2xl shadow-2xl border border-prime/20 p-4 w-64 animate-in fade-in slide-in-from-bottom-4 duration-300">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-bold text-prime uppercase tracking-wider">Agri Assistant</span>
                        <button onClick={() => setShowAssistant(false)} className="text-gray-400 hover:text-red-500">
                            <X size={16} />
                        </button>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3 mb-3 min-h-[60px]">
                        <p className="text-sm text-gray-700 font-medium italic">{transcript || "Ask me anything..."}</p>
                        {response && <p className="text-xs text-prime mt-2 font-bold">— {response}</p>}
                    </div>
                    <button
                        onClick={startAssistant}
                        disabled={isListening}
                        className={`w-full py-2 rounded-xl flex items-center justify-center gap-2 transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-prime text-white hover:bg-sec'
                            }`}
                    >
                        {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                        {isListening ? "Listening..." : "Tap to Speak"}
                    </button>
                </div>
            )}

            <button
                onClick={() => setShowAssistant(!showAssistant)}
                className={`w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all transform hover:scale-110 active:scale-95 ${showAssistant ? 'bg-red-500 text-white rotate-90' : 'bg-prime text-white'
                    }`}
            >
                {showAssistant ? <X size={24} /> : <Volume2 size={24} />}
            </button>
        </div>
    );
}
