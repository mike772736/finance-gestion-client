// src/components/NotificationCenter.jsx
import { LuCheck, LuX, LuTriangleAlert, LuInfo } from "react-icons/lu";
import { useNotification } from "../contexts/NotificationContext";

const ICONS = {
  success: LuCheck,
  error:   LuX,
  warning: LuTriangleAlert,
  info:    LuInfo,
};

function NotificationCenter() {
  const { notifications, removeNotification } = useNotification();

  return (
    <>
      {notifications.map((notif, index) => {
        const Icon = ICONS[notif.type] || LuInfo;
        return (
          <div
            key={notif.id}
            className={`notif-toast notif-toast--${notif.type || "info"}`}
            style={{ top: `${20 + index * 80}px` }}
            role="alert"
            aria-live="polite"
          >
            <Icon size={17} style={{ flexShrink: 0 }} />
            <span style={{ flex: 1 }}>{notif.message}</span>
            <button
              onClick={() => removeNotification(notif.id)}
              style={{
                background: "none", border: "none",
                color: "inherit", cursor: "pointer",
                padding: 0, display: "flex", alignItems: "center",
                opacity: 0.8,
              }}
              aria-label="Fermer"
            >
              <LuX size={16} />
            </button>
          </div>
        );
      })}
    </>
  );
}

export default NotificationCenter;
