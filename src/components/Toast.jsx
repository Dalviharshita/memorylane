import { useEffect } from "react";
import "../styles/Toast.css";

function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      onClose();
    }, 2600);

    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const icon =
    toast.type === "error" ? "⚠️" : toast.type === "info" ? "💡" : "✅";

  return (
    <div className={`toast toast-${toast.type || "success"}`} role="status">
      <span className="toast-icon">{icon}</span>
      <span>{toast.message}</span>
    </div>
  );
}

export default Toast;
