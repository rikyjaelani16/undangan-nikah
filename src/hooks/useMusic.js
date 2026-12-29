import { useCallback, useEffect, useRef, useState } from 'react';

const startPlayback = (audio) => {
  // Browser boleh menolak; status tombol tetap mengikuti event audio.
  audio?.play().catch(() => {});
};

export default function useMusic(src) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!src) return undefined;

    const audio = new Audio(src);
    audio.loop = true;
    audio.preload = 'none';
    audioRef.current = audio;

    let resumeOnVisible = false;
    const handlePlay = () => setIsPlaying(true);
    const handleStop = () => setIsPlaying(false);
    const handleVisibility = () => {
      if (document.hidden) {
        resumeOnVisible = !audio.paused;
        audio.pause();
      } else if (resumeOnVisible) {
        resumeOnVisible = false;
        startPlayback(audio);
      }
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handleStop);
    audio.addEventListener('error', handleStop);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handleStop);
      audio.removeEventListener('error', handleStop);
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;
      setIsPlaying(false);
    };
  }, [src]);

  const play = useCallback(() => startPlayback(audioRef.current), []);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) startPlayback(audio);
    else audio.pause();
  }, []);

  return { isPlaying, play, toggle, audioRef };
}
