import React, { useState, useContext, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login, googleLogin } = useContext(AuthContext);
    const navigate = useNavigate();
    const googleBtnRef = useRef(null);

    useEffect(() => {
        if (!GOOGLE_CLIENT_ID || !googleBtnRef.current) return;

        const initializeGoogleButton = () => {
            if (!window.google?.accounts?.id || !googleBtnRef.current) return;
            window.google.accounts.id.initialize({
                client_id: GOOGLE_CLIENT_ID,
                callback: async (response) => {
                    try {
                        setError('');
                        await googleLogin(response.credential);
                        toast.success('Signed in with Google');
                        navigate('/');
                    } catch (err) {
                        setError(err.response?.data?.error || 'Google login failed');
                    }
                }
            });
            googleBtnRef.current.innerHTML = '';
            window.google.accounts.id.renderButton(googleBtnRef.current, {
                theme: 'outline',
                size: 'large',
                shape: 'pill',
                text: 'signin_with',
                width: 320
            });
        };

        if (window.google?.accounts?.id) {
            initializeGoogleButton();
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = initializeGoogleButton;
        document.body.appendChild(script);
    }, [googleLogin, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await login(email, password);
            toast.success('Welcome back!');
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to login');
        }
    };

    return (
        <div className="min-h-screen bg-surface flex items-center justify-center p-4">
            <div className="bg-surface-container-lowest p-8 rounded-2xl w-full max-w-md shadow-xl border border-outline-variant/20">
                <h1 className="text-3xl font-black text-on-surface mb-6 text-center">Welcome Back</h1>
                {error && <div className="bg-error-container text-on-error-container p-3 rounded-lg mb-4 text-sm font-semibold">{error}</div>}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-on-surface mb-1">Email</label>
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required 
                            className="w-full p-3 rounded-lg bg-surface-container focus:outline-none focus:ring-2 focus:ring-primary/50" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-on-surface mb-1">Password</label>
                        <input type="password" value={password} onChange={e => setPassword(e.target.value)} required 
                            className="w-full p-3 rounded-lg bg-surface-container focus:outline-none focus:ring-2 focus:ring-primary/50" />
                    </div>
                    <button type="submit" className="w-full bg-primary text-white font-bold py-3 rounded-lg hover:bg-primary/90 transition-colors">
                        Log In
                    </button>
                </form>
                {GOOGLE_CLIENT_ID && (
                    <div className="mt-5">
                        <div className="relative my-4">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-outline-variant/30" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-surface-container-lowest px-2 text-on-surface-variant font-bold tracking-wider">or continue with</span>
                            </div>
                        </div>
                        <div className="flex justify-center">
                            <div ref={googleBtnRef} />
                        </div>
                    </div>
                )}
                <p className="mt-6 text-center text-sm text-on-surface-variant">
                    Don't have an account? <Link to="/register" className="text-primary font-bold hover:underline">Sign up</Link>
                </p>
            </div>
        </div>
    );
}
