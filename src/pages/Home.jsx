import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { loadMemories } from "../utils/memoryStore";
import "../styles/Home.css";

const FEATURES = [
  {
    emoji: "📸",
    title: "Save the photo",
    text: "Attach a pic to every memory so the moment stays exactly as it looked.",
    cardClass: "card-pink",
    star: "⭐",
  },
  {
    emoji: "⭐",
    title: "Pin a favourite",
    text: "Mark the ones that matter most and they'll always float to the top.",
    cardClass: "card-yellow",
    star: "💛",
  },
  {
    emoji: "🔍",
    title: "Find it again",
    text: "Search by friend, place, or title — or sort the wall however you like.",
    cardClass: "card-lime",
    star: "🌿",
  },
];

const POLAROIDS = [
  { className: "pol-1", tapeClass: "tape-pink",   bg: "#ffe4f0", emoji: "🌸", label: "besties 💕" },
  { className: "pol-2", tapeClass: "tape-lime",   bg: "#e4fff0", emoji: "🎉", label: "bday blast!" },
  { className: "pol-3", tapeClass: "tape-cyan",   bg: "#e0faff", emoji: "🏖️", label: "beach day"   },
  { className: "pol-4", tapeClass: "tape-yellow", bg: "#fffbe0", emoji: "🎶", label: "concert!!"   },
  { className: "pol-5", tapeClass: "tape-purple", bg: "#f5e0ff", emoji: "💜", label: "road trip"   },
];

const STICKERS = [
  { emoji: "⭐", style: { top: "-14px", right: "30px",  transform: "rotate(12deg)",  fontSize: "2rem"   } },
  { emoji: "💫", style: { top: "80px",  right: "-10px", transform: "rotate(-8deg)",  fontSize: "1.6rem" } },
  { emoji: "🦋", style: { bottom: "20px", left: "-10px", transform: "rotate(10deg)", fontSize: "1.5rem" } },
  { emoji: "🌈", style: { bottom: "60px", right: "5px",  transform: "rotate(-12deg)", fontSize: "1.6rem" } },
  { emoji: "💖", style: { top: "10px",  left: "8px",    transform: "rotate(-15deg)", fontSize: "1.3rem" } },
];

function Home() {
  const [memoryCount, setMemoryCount] = useState(0);

  useEffect(() => {
    setMemoryCount(loadMemories().length);
  }, []);

  return (
    <>
      <Navbar />

      <div className="home">
        <div className="home-content">

          {/* Hero */}
          <section className="hero">
            <div className="hero-left">
              <p className="home-eyebrow">✨ digital keepsake box ✨</p>

              <h1>
                Memory<span className="title-accent">Lane</span>
              </h1>

              <p className="hero-lead">
                Every friendship has a story. Build a scrapbook of photos,
                moments &amp; memories you'll always want to keep! 💖
              </p>

              <div className="home-actions">
                <Link to="/create" className="btn-primary">
                  ✏️ Create a memory
                </Link>

                {memoryCount > 0 && (
                  <Link to="/scrapbook" className="btn-secondary">
                    📖 View {memoryCount}{" "}
                    {memoryCount === 1 ? "memory" : "memories"}
                  </Link>
                )}
              </div>
            </div>

            {/* Polaroid collage */}
            <div className="polaroid-collage">
              {POLAROIDS.map(({ className, tapeClass, bg, emoji, label }) => (
                <div className={`polaroid ${className}`} key={label}>
                  <div className={`tape ${tapeClass}`} />
                  <div className="polaroid-inner" style={{ background: bg }}>
                    {emoji}
                  </div>
                  <div className="polaroid-label">{label}</div>
                </div>
              ))}

              {STICKERS.map(({ emoji, style }) => (
                <div className="sticker" style={style} key={emoji + style.top}>
                  {emoji}
                </div>
              ))}
            </div>
          </section>

          {/* Divider */}
          <div className="section-rule">
            <span>✦ what you can do ✦</span>
          </div>

          {/* Feature cards */}
          <div className="feature-grid">
            {FEATURES.map(({ emoji, title, text, cardClass, star }) => (
              <div className={`feature-card ${cardClass}`} key={title}>
                <div className="card-star">{star}</div>
                <span className="feature-icon-wrap">{emoji}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>

        </div>
      </div>
    </>
  );
}

export default Home;
