// Player.jsx
import { useState, useRef, useEffect } from "react";
import { Play, Pause, X } from "lucide-react";
import { motion } from "framer-motion";

function Player({ song, theme, onClose }) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const audioRef = useRef(null);
    const progressBarRef = useRef(null);

    useEffect(() => {
        if (!song || !song.audioPath) {
            console.log('No audio path available');
            return;
        }

        // Reset player state when song changes
        setIsPlaying(false);
        setCurrentTime(0);
        
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
            audioRef.current.load(); // Reload the new source
        }

        console.log('Loading audio from:', song.audioPath);

        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.currentTime = 0;
            }
        };
    }, [song]);

    const togglePlay = () => {
        if (!audioRef.current || !song.audioPath) return;
        
        if (audioRef.current.paused) {
            audioRef.current.play()
                .then(() => setIsPlaying(true))
                .catch(err => {
                    console.error('Playback error:', err);
                    setIsPlaying(false);
                });
        } else {
            audioRef.current.pause();
            setIsPlaying(false);
        }
    };

    const handleTimeUpdate = () => {
        if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
        }
    };

    const handleLoadedMetadata = () => {
        if (audioRef.current) {
            setDuration(audioRef.current.duration);
        }
    };

    const handleSeek = (e) => {
        if (!audioRef.current || !progressBarRef.current) return;
        
        const rect = progressBarRef.current.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        const newTime = pos * duration;
        
        audioRef.current.currentTime = newTime;
        setCurrentTime(newTime);
    };

    const handleEnded = () => {
        setIsPlaying(false);
        setCurrentTime(0);
    };

    const formatTime = (time) => {
        if (isNaN(time)) return "0:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    return (
        <>
            {/* Backdrop */}
            <motion.div
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
            />

            {/* Player Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className={`fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-2xl ${
                    theme === "dark" 
                        ? "bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700" 
                        : "bg-gradient-to-br from-white to-slate-50 border-slate-200"
                } rounded-3xl border-2 shadow-2xl p-8 z-50`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className={`absolute top-4 right-4 p-2 rounded-full ${
                        theme === "dark" 
                            ? "bg-slate-700 hover:bg-slate-600 text-slate-300" 
                            : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                    } transition-all hover:scale-110 active:scale-95`}
                >
                    <X size={20} />
                </button>

                {/* Song Info */}
                <div className="mb-8">
                    <div className={`text-2xl font-bold mb-2 ${
                        theme === "dark" ? "text-slate-100" : "text-slate-800"
                    }`}>
                        {song.title}
                    </div>
                    <div className={`text-lg ${
                        theme === "dark" ? "text-slate-400" : "text-slate-600"
                    }`}>
                        {song.artist}
                    </div>
                    {song.year && (
                        <div className={`text-sm mt-1 ${
                            theme === "dark" ? "text-slate-500" : "text-slate-500"
                        }`}>
                            {song.year}
                        </div>
                    )}
                </div>

                {/* Audio Element */}
                {song.audioPath ? (
                    <audio
                        ref={audioRef}
                        src={song.audioPath}
                        onTimeUpdate={handleTimeUpdate}
                        onLoadedMetadata={handleLoadedMetadata}
                        onEnded={handleEnded}
                        onError={(e) => {
                            console.error('Audio error:', e);
                            console.error('Failed to load:', song.audioPath);
                        }}
                    />
                ) : (
                    <div className={`mb-6 text-center text-sm ${
                        theme === "dark" ? "text-amber-400" : "text-amber-600"
                    }`}>
                        ⚠️ Audio file not found for this song
                    </div>
                )}

                {/* Progress Bar */}
                <div className="mb-6">
                    <div
                        ref={progressBarRef}
                        onClick={handleSeek}
                        className={`w-full h-2 rounded-full ${
                            theme === "dark" ? "bg-slate-700" : "bg-slate-200"
                        } cursor-pointer relative overflow-hidden mb-2`}
                    >
                        <div
                            className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-purple-600 to-blue-600 transition-all"
                            style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                        />
                    </div>
                    <div className={`flex justify-between text-sm ${
                        theme === "dark" ? "text-slate-400" : "text-slate-600"
                    }`}>
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                    </div>
                </div>

                {/* Play/Pause Button */}
                <div className="flex justify-center">
                    <button
                        onClick={togglePlay}
                        disabled={!song.audioPath}
                        className={`w-16 h-16 rounded-full ${
                            song.audioPath 
                                ? "bg-gradient-to-r from-purple-600 to-blue-600 hover:shadow-xl hover:scale-110" 
                                : "bg-slate-400 cursor-not-allowed"
                        } text-white shadow-lg transition-all active:scale-95 flex items-center justify-center`}
                    >
                        {isPlaying ? <Pause size={28} fill="white" /> : <Play size={28} fill="white" className="ml-1" />}
                    </button>
                </div>
            </motion.div>
        </>
    );
}

export default Player;