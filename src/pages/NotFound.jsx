import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/NotFound.css";

function NotFound() {
  return (
    <>
      <Navbar />
      <div className="not-found">
        <span className="not-found-icon">💔</span>
        <h1>404</h1>
        <p>This page wandered off and got lost.</p>
        <Link to="/" className="not-found-btn">
          Back to Home
        </Link>
      </div>
    </>
  );
}

export default NotFound;
