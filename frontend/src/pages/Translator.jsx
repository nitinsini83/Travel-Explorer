import React, { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import { travelAPI } from '../services/api';

export default function Translator() {
    const [listening, setListening] = useState(false);
    const [inputLanguage, setInputLanguage] = useState('en-US'); // Native language
    const [targetLanguage, setTargetLanguage] = useState('ja'); // e.g. Japanese
    
    const [interimTranscript, setInterimTranscript] = useState('');
    const [finalTranscript, setFinalTranscript] = useState('');
    const [translatedText, setTranslatedText] = useState('');
    const [isTranslating, setIsTranslating] = useState(false);

    // Setup Speech Recognition
    let recognition = null;
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = inputLanguage;
    }

    const startListening = () => {
        if (!recognition) return alert('Speech recognition not supported in this browser. Try Chrome/Edge.');
        
        // Reset states
        setInterimTranscript('');
        setFinalTranscript('');
        setTranslatedText('');

        recognition.onstart = () => setListening(true);
        recognition.onend = () => setListening(false);
        
        recognition.onresult = (event) => {
            let finalStr = '';
            let interimStr = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalStr += event.results[i][0].transcript;
                } else {
                    interimStr += event.results[i][0].transcript;
                }
            }
            setInterimTranscript(interimStr);
            if (finalStr) {
                setFinalTranscript(finalStr);
                translateAndSpeak(finalStr); // Trigger AI backend translation once final
            }
        };

        recognition.start();
    };

    const translateAndSpeak = async (text) => {
        setIsTranslating(true);
        try {
            // Call AI microservice to strictly translate
            const res = await travelAPI.translate({ text, targetLang: targetLanguage });
            const translationResponse = res.data.translation;
            setTranslatedText(translationResponse);

            // Native TTS
            const utterance = new SpeechSynthesisUtterance(translationResponse);
            // Optional: Hacky locale mapping. For production we map "ja" -> "ja-JP"
            utterance.lang = targetLanguage === 'ja' ? 'ja-JP' : targetLanguage === 'es' ? 'es-ES' : targetLanguage === 'fr' ? 'fr-FR' : 'it-IT';
            window.speechSynthesis.speak(utterance);
        } catch (err) {
            console.error('Translation failed', err);
            setTranslatedText("Translation Failed. Check Connection.");
        } finally {
            setIsTranslating(false);
        }
    };

    return (
        <Layout>
            <main className="pt-24 pb-20 px-4 md:px-8 max-w-4xl mx-auto min-h-screen">
                <div className="mb-12 text-center">
                    <span className="material-symbols-outlined text-6xl text-primary mb-4">translate</span>
                    <h1 className="text-4xl md:text-5xl font-black text-on-surface tracking-tight font-headline">Live AI Translator</h1>
                    <p className="text-on-surface-variant font-medium mt-2 max-w-lg mx-auto">Speak in your native language, and Travel Explorer's AI will instantly read and voice the translation locally.</p>
                </div>

                <div className="bg-surface-container-low rounded-[3rem] p-8 md:p-14 shadow-2xl relative border border-outline-variant/30 text-center overflow-hidden">
                    
                    {/* Controls */}
                    <div className="flex justify-center items-center gap-4 mb-12 relative z-10">
                        <select 
                            value={inputLanguage} 
                            onChange={(e) => setInputLanguage(e.target.value)}
                            className="bg-surface-container-highest border-none rounded-xl px-4 py-3 font-bold focus:ring-primary shadow-sm">
                            <option value="en-US">English (US)</option>
                        </select>
                        <span className="material-symbols-outlined text-on-surface-variant font-bold">arrow_forward</span>
                        <select 
                            value={targetLanguage} 
                            onChange={(e) => setTargetLanguage(e.target.value)}
                            className="bg-primary text-on-primary border-none rounded-xl px-4 py-3 font-bold focus:ring-primary shadow-md cursor-pointer outline-none">
                            <option value="ja">Japanese (日本)</option>
                            <option value="es">Spanish (Español)</option>
                            <option value="fr">French (Français)</option>
                            <option value="it">Italian (Italiano)</option>
                            <option value="ko">Korean (한국어)</option>
                        </select>
                    </div>

                    {/* Microphone Action */}
                    <div className="mb-12 relative z-10">
                        <button 
                            onClick={startListening}
                            disabled={listening}
                            className={`w-32 h-32 rounded-full flex items-center justify-center transform transition-all mx-auto ${listening ? 'bg-error scale-110 shadow-error/50 shadow-[0_0_60px_-15px_rgba(0,0,0,0.3)] animate-pulse text-white' : 'bg-primary text-on-primary hover:scale-105 hover:shadow-xl active:scale-95'}`}>
                            <span className="material-symbols-outlined text-5xl">{listening ? 'mic' : 'mic_none'}</span>
                        </button>
                        <p className="mt-6 font-bold text-on-surface-variant uppercase tracking-widest text-sm">
                            {listening ? 'Listening...' : 'Tap to Speak'}
                        </p>
                    </div>

                    {/* Transcripts */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10 text-left">
                        <div className="bg-surface-container-highest p-8 rounded-3xl min-h-[160px] relative">
                            <span className="text-[10px] uppercase font-black tracking-widest absolute top-4 left-6 text-on-surface-variant">Your Voice</span>
                            <div className="pt-4 mt-2">
                                <p className="text-on-surface text-lg md:text-xl font-medium leading-relaxed">
                                    {finalTranscript}
                                    <span className="text-on-surface-variant italic opacity-70">{interimTranscript}</span>
                                </p>
                            </div>
                        </div>

                        <div className="bg-primary-container p-8 rounded-3xl min-h-[160px] relative">
                            <span className="text-[10px] uppercase font-black tracking-widest absolute top-4 left-6 text-on-primary-container">AI Spoken Translation</span>
                            <div className="pt-4 mt-2">
                                {isTranslating ? (
                                    <div className="flex gap-2 items-center mt-2">
                                        <div className="w-2 h-2 bg-on-primary-container rounded-full animate-bounce"></div>
                                        <div className="w-2 h-2 bg-on-primary-container rounded-full animate-bounce delay-100"></div>
                                        <div className="w-2 h-2 bg-on-primary-container rounded-full animate-bounce delay-200"></div>
                                    </div>
                                ) : (
                                    <p className="text-on-primary-container text-2xl md:text-3xl font-black leading-tight">
                                        {translatedText}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </Layout>
    );
}
