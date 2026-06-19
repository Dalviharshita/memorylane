import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { loadMemories } from "../utils/memoryStore";
import "../styles/Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [memoryCount, setMemoryCount] = useState(0);

  useEffect(() => {
    setMemoryCount(loadMemories().length);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <NavLink to="/" className="logo" onClick={closeMenu}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
        Memory<span className="logo-lane">Lane</span>
      </NavLink>

      <button
        className={`menu-toggle ${menuOpen ? "open" : ""}`}
        onClick={() => setMenuOpen((o) => !o)}
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      <div className={`nav-links ${menuOpen ? "show" : ""}`}>
        <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
        <NavLink to="/create" onClick={closeMenu}>Create</NavLink>
        <NavLink to="/scrapbook" onClick={closeMenu}>
          My Scrapbook
          {memoryCount > 0 && (
            <span className="nav-badge" aria-label={`${memoryCount} memories`}>
              {memoryCount}
            </span>
          )}
        </NavLink>
      </div>
    </nav>
  );
}

export default Navbar;
