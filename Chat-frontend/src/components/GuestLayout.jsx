import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function GuestLayout() {
    const { token } = useAuth();
    if (token) {
        return <Navigate to="/" />;
    }

    return (
        <div className="container flex items-center justify-center" style={{ minHeight: '100vh' }}>
            <div className="w-100" style={{ maxWidth: '400px' }}>
                <Outlet />
            </div>
        </div>
    );
}
