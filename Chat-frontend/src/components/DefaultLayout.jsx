import { useRef, useCallback, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function DefaultLayout() {
    const { user, token, logout } = useAuth();
    const layoutRef = useRef(null);
    const [totalUnread, setTotalUnread] = useState(0);

    const closeSidebar = useCallback(() => {
        layoutRef.current?.removeAttribute("data-sidebar-open");
    }, []);

    if (!token) {
        return <Navigate to="/login" />;
    }

    return (
        <div data-sidebar-layout ref={layoutRef}>
            <nav data-topnav>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 1rem', width: '100%' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <button data-sidebar-toggle style={{ color: 'var(--primary)' }}>☰</button>
                        <strong>Chat</strong>
                        {totalUnread > 0 && (
                            <span className="badge" style={{
                                backgroundColor: 'var(--danger)',
                                color: '#fff',
                                minWidth: '1.4em',
                                textAlign: 'center',
                                borderRadius: '999px',
                                fontSize: '0.7rem',
                                padding: '0.15em 0.45em',
                            }}>
                                {totalUnread}
                            </span>
                        )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <small style={{ opacity: 0.6 }}>{user?.name}</small>
                        <button onClick={logout} className="outline small">
                            Log out
                        </button>
                    </div>
                </div>
            </nav>
            <Outlet context={{ closeSidebar, setTotalUnread }} />
        </div>
    );
}
