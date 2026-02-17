import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            await login(email, password);
        } catch (err) {
            setError(
                err.response?.status === 401
                    ? "Invalid email or password"
                    : "Something went wrong. Try again."
            );
        }
    };

    return (
        <article className="card">
            <header>
                <h3>Sign in</h3>
            </header>

            {error && (
                <div role="alert" data-variant="error">{error}</div>
            )}

            <form onSubmit={handleSubmit}>
                <FormField id="email" label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" />
                <FormField id="password" label="Password" type="password" value={password} onChange={setPassword} autoComplete="current-password" />
                <button type="submit" className="w-100 mt-4">Sign in</button>
            </form>

            <footer>
                <p className="text-center text-light" style={{ fontSize: '0.8rem' }}>
                    No account? <Link to="/signup">Sign up</Link>
                </p>
            </footer>
        </article>
    );
}
