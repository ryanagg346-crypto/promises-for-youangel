import { useEffect, useRef, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Setup audio element once (on component mount)
  useEffect(() => {
    audioRef.current = new Audio("/bgmusic.mp3"); // public/bgmusic.mp3 → served at root /
    audioRef.current.loop = true;                 // ♾️ loops forever (remove line if one-time play)
    audioRef.current.volume = 0.35;               // gentle romantic level (0.2–0.45 is sweet spot)
    audioRef.current.preload = "auto";            // preloads for smoother start

    // Cleanup (pause & reset) when unmounting
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, []);

  // Start playing on first real user click/tap anywhere
  useEffect(() => {
    if (hasInteracted) return;

    const handleFirstInteraction = () => {
      if (audioRef.current) {
        audioRef.current.play().catch((err) => {
          console.warn("Audio play prevented:", err); // logs issues (rare with click)
        });
      }
      setHasInteracted(true);
      // Clean up listener after first successful interaction
      window.removeEventListener("click", handleFirstInteraction);
    };

    window.addEventListener("click", handleFirstInteraction);

    return () => {
      window.removeEventListener("click", handleFirstInteraction);
    };
  }, [hasInteracted]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />

        {/* Optional cute toggle button (appears after first click) */}
        {hasInteracted && (
          <button
            onClick={() => {
              if (audioRef.current) {
                if (audioRef.current.paused) {
                  audioRef.current.play();
                } else {
                  audioRef.current.pause();
                }
              }
            }}
            className="fixed bottom-5 right-5 z-50 px-4 py-2 bg-pink-600/80 hover:bg-pink-700 text-white text-sm rounded-full shadow-lg backdrop-blur-sm transition-all flex items-center gap-2"
          >
            {audioRef.current?.paused ? "♡ Play Love Song" : "💤 Pause"}
          </button>
        )}

        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;