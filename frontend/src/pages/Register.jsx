import React, { useState, useContext } from 'react';
import { toast } from 'sonner';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function Register() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(username, email, password);
            toast.success('Account created — welcome aboard!');
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to register');
        }
    };

    return (
        <div className="min-h-screen bg-surface flex items-center justify-center p-4">
            <div className="bg-surface-container-lowest p-8 rounded-2xl w-full max-w-md shadow-xl border border-outline-variant/20">
                <h1 className="text-3xl font-black text-on-surface mb-6 text-center">Join the Explorers</h1>
                {error && <div className="bg-error-container text-on-error-container p-3 rounded-lg mb-4 text-sm font-semibold">{error}</div>}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-on-surface mb-1">Username</label>
                        <input type="text" value={username} onChange={e => setUsername(e.target.value)} required 
                            className="w-full p-3 rounded-lg bg-surface-container focus:outline-none focus:ring-2 focus:ring-primary/50" />
                    </div>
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
                        Sign Up
                    </button>
                </form>
                <p className="mt-6 text-center text-sm text-on-surface-variant">
                    Already have an account? <Link to="/login" className="text-primary font-bold hover:underline">Log in</Link>
                </p>
            </div>
        </div>
    );
}
