export default function BlockedAdminPage() {
  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: "linear-gradient(135deg, #ff0000 0%, #ff00ff 25%, #00ff00 50%, #ffff00 75%, #ff0000 100%)",
        animation: "rainbow 2s linear infinite",
      }}
    >
      <style>{`
        @keyframes rainbow {
          0% { filter: hue-rotate(0deg); }
          100% { filter: hue-rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }
        .message-text {
          animation: pulse 0.5s ease-in-out infinite, shake 0.3s ease-in-out infinite;
          text-shadow: 
            0 0 10px #fff,
            0 0 20px #fff,
            0 0 30px #ff00de,
            0 0 40px #ff00de,
            0 0 50px #ff00de,
            0 0 60px #ff00de,
            0 0 70px #ff00de;
        }
      `}</style>
      <div className="text-center">
        <h1 
          className="message-text text-4xl md:text-6xl lg:text-8xl font-black text-white leading-tight"
          style={{
            fontFamily: "Arial Black, sans-serif",
            WebkitTextStroke: "3px black",
          }}
        >
          تعال مص بتاع عمك
          <br />
          <span 
            className="text-5xl md:text-7xl lg:text-9xl"
            style={{
              background: "linear-gradient(45deg, #ff0000, #ff00ff, #00ffff, #ffff00)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              WebkitTextStroke: "2px white",
            }}
          >
            DARKCODE
          </span>
          <br />
          ياكسمك
        </h1>
      </div>
    </div>
  );
}
