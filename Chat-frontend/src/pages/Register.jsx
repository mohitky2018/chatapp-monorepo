import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";

export default function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [passwordConfirmation, setPasswordConfirmation] = useState("");
    const [error, setError] = useState(null);
    const { register, login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            await register(name, email, password, passwordConfirmation);
            await login(email, password);
        } catch (err) {
            const errors = err.response?.data?.errors;
            setError(
                errors
                    ? Object.values(errors).flat().join(" ")
                    : "Something went wrong. Try again."
            );
        }
    };

    return (
        <article className="card">
            <header>
                <h3>Create account</h3>
            </header>

            {error && (
                <div role="alert" data-variant="error">{error}</div>
            )}

            <form onSubmit={handleSubmit}>
                <FormField id="name" label="Name" value={name} onChange={setName} />
                <FormField id="email" label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" />
                <FormField id="password" label="Password" type="password" value={password} onChange={setPassword} />
                <FormField id="password_confirmation" label="Confirm password" type="password" value={passwordConfirmation} onChange={setPasswordConfirmation} />
                <button type="submit" className="w-100 mt-4">Sign up</button>
            </form>

            <footer>
                <p className="text-center text-light" style={{ fontSize: '0.8rem' }}>
                    Have an account? <Link to="/login">Sign in</Link>
                </p>
            </footer>
        </article>
    );
}
