import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

const AuthContext = createContext({
    user: null,
    token: null,
    login: () => { },
    register: () => { },
    logout: () => { },
});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem("ACCESS_TOKEN"));

    useEffect(() => {
        if (token) {
            api.get("/user")
                .then(({ data }) => {
                    setUser(data);
                })
                .catch(() => {
                    setToken(null);
                    localStorage.removeItem("ACCESS_TOKEN");
                });
        }
    }, [token]);

    const login = async (email, password) => {
        try {
            const response = await api.post("/login", { email, password });
            const { access_token, refresh_token } = response.data;
            setToken(access_token);
            localStorage.setItem("ACCESS_TOKEN", access_token);
            localStorage.setItem("REFRESH_TOKEN", refresh_token);

            const userResponse = await api.get("/user", {
                headers: { Authorization: `Bearer ${access_token}` }
            });
            setUser(userResponse.data);

            return response;
        } catch (error) {
            throw error;
        }
    };

    const register = async (name, email, password, password_confirmation) => {
        return await api.post("/register", { name, email, password, password_confirmation });
    };

    const logout = async () => {
        try {
            await api.post("/logout");
        } finally {
            setUser(null);
            setToken(null);
            localStorage.removeItem("ACCESS_TOKEN");
            localStorage.removeItem("REFRESH_TOKEN");
        }
    };

    return (
        <AuthContext.Provider value={{ user, token, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
