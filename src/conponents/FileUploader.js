import React, { useRef, useState } from "react";
import {
  FaMicrophone,
  FaStop,
  FaSpinner,
  FaExclamationCircle,
  FaPause,
  FaPlay,
} from "react-icons/fa";
import idleAvatar from "../assets/idle.gif";
import listeningAvatar from "../assets/listening.gif";
import talkingAvatar from "../assets/talking.gif";

const FileUploader = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioURL, setAudioURL] = useState(null); // Store the audio URL

  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  // Start recording
  const startRecording = async () => {
    try {
      setError("");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const audioChunks = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: "audio/mpeg" });
        setAudioBlob(audioBlob);
        setAudioURL(URL.createObjectURL(audioBlob)); // Set the audio URL
        uploadRecording(audioBlob);
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      setError("Could not access microphone. Please allow microphone access.");
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  // Upload recorded audio
  const uploadRecording = async (blob) => {
    if (!blob) {
      alert("No audio recorded!");
      return;
    }

    const formData = new FormData();
    formData.append("file", blob, "recording.mp3");

    try {
      setLoading(true);
      const response = await fetch(
        "http://203.161.63.195:8004/audio-to-text/",
        {
          method: "POST",
          headers: {
            accept: "application/json",
          },
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to upload audio");
      }

      const result = await response.json();
      setResult(result);
    } catch (err) {
      console.error("Error uploading audio:", err);
      setError("Failed to upload audio. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Handle audio playback
  const handlePlay = () => {
    if (audioRef.current) {
      setIsPlaying(true);
      audioRef.current.play();
    }
  };

  const handlePause = () => {
    if (audioRef.current) {
      setIsPlaying(false);
      audioRef.current.pause();
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
  };

  // Determine avatar state
  const getAvatar = () => {
    if (isRecording) return listeningAvatar;
    if (isPlaying) return talkingAvatar;
    return idleAvatar;
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center ">
      <div className="bg-white shadow-lg rounded-lg p-8 max-w-lg w-full text-center">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">
          Audio Transcripter AI
        </h1>
        {/* Avatar */}
        <div className="flex justify-center mb-6">
          <img src={getAvatar()} alt="Avatar" className="w-full h-full" />
        </div>
        <div className="mb-6">
          {isRecording ? (
            <button
              onClick={stopRecording}
              className="bg-red-500 text-white py-2 px-4 rounded-full flex items-center justify-center gap-2 hover:bg-red-600 transition duration-300"
            >
              <FaStop className="text-xl" />
              Stop Recording
            </button>
          ) : (
            <button
              onClick={startRecording}
              className="bg-blue-500 text-white py-2 px-4 rounded-full flex items-center justify-center gap-2 hover:bg-blue-600 transition duration-300"
            >
              <FaMicrophone className="text-xl" />
              Start Recording
            </button>
          )}
        </div>

        {loading && (
          <div className="flex items-center justify-center text-blue-500">
            <FaSpinner className="animate-spin text-3xl" />
            <p className="ml-2">Uploading...</p>
          </div>
        )}

        {/* Playback Controls */}
        {audioBlob && (
          <div className="mb-6">
            <p className="text-gray-700 mb-2 font-medium">
              Play the recording:
            </p>
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={isPlaying ? handlePause : handlePlay}
                className="bg-green-500 text-white py-2 px-4 rounded-full flex items-center justify-center gap-2 hover:bg-green-600 transition duration-300"
              >
                {isPlaying ? (
                  <FaPause className="text-xl" />
                ) : (
                  <FaPlay className="text-xl" />
                )}
                {isPlaying ? "Pause" : "Play"}
              </button>
              <audio ref={audioRef} src={audioURL} onEnded={handleEnded} />
            </div>
          </div>
        )}

        {result && (
          <div className="mt-6 text-left">
            <h2 className="text-xl font-semibold mb-2 text-gray-700">
              Converted Text:
            </h2>
            <div className="bg-gray-100 p-4 rounded-lg text-gray-800 whitespace-pre-wrap">
              {JSON.stringify(result?.text, null, 2)}
            </div>
          </div>
        )}

        {error && (
          <div className="text-red-500 flex items-center justify-center gap-2 mt-4">
            <FaExclamationCircle className="text-2xl" />
            <p>{error}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileUploader;
