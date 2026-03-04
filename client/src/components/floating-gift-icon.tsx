
import { Gift } from "lucide-react";
import { useLocation } from "wouter";

export function FloatingGiftIcon() {
  const [, setLocation] = useLocation();

  return (
    <button
      onClick={() => setLocation("/free-gift")}
      className="fixed left-4 top-1/2 -translate-y-1/2 z-50 group"
      aria-label="Free Gift"
    >
      <div className="relative">
        {/* 3D Gift Box with Animation */}
        <div className="w-16 h-16 bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-600 rounded-2xl shadow-2xl transform transition-all duration-300 group-hover:scale-110 group-hover:rotate-12 animate-bounce">
          {/* Ribbon Effect */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-1 h-full bg-yellow-300 opacity-80"></div>
            <div className="absolute w-full h-1 bg-yellow-300 opacity-80"></div>
          </div>
          
          {/* Gift Icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <Gift className="w-8 h-8 text-white drop-shadow-lg" />
          </div>
          
          {/* Sparkle Effects */}
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full animate-ping"></div>
          <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-pink-400 rounded-full animate-pulse"></div>
        </div>
        
        {/* Text Label */}
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
          <span className="text-xs font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-600 drop-shadow-sm">
            Free Gift
          </span>
        </div>
        
        {/* Glow Effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-pink-400 to-purple-600 rounded-2xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity -z-10"></div>
      </div>
    </button>
  );
}
