import React, { useState } from 'react';
import { toast } from 'sonner';
import Layout from '../components/layout/Layout';
import { contentAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Upload() {
    const [formData, setFormData] = useState({
        title: '',
        location: '',
        caption: '',
        tags: ''
    });
    const [imageFile, setImageFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const isVideoPreview = Boolean(imageFile?.type?.startsWith('video/'));

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!imageFile) {
            setError('Please select an image or video to upload.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const data = new FormData();
            data.append('title', formData.title);
            data.append('location', formData.location);
            data.append('caption', formData.caption);
            data.append('tags', formData.tags);
            data.append('image', imageFile);

            await contentAPI.uploadContent(data);
            toast.success('Published! Your post is live on Explore.');
            navigate('/explore');
        } catch (err) {
            const msg = err.response?.data?.error || 'Failed to upload. Please double check configurations.';
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <main className="pt-24 pb-32 px-6 lg:px-12 max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                <div className="bg-white dark:bg-slate-800 p-8 rounded-[2rem] shadow-xl border border-outline-variant/20">
                    <h1 className="text-3xl font-black text-on-surface mb-2">Publish Photo</h1>
                    <p className="text-on-surface-variant font-medium mb-8">Share your aesthetic global discoveries.</p>
                    {error && <div className="bg-error-container text-on-error-container p-4 rounded-xl mb-6 font-semibold">{error}</div>}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-on-surface mb-2">Select Media (Image or Video)</label>
                            <input type="file" accept="image/*,video/*" onChange={handleFileChange} required 
                                className="w-full text-sm text-on-surface file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-primary-container file:text-primary hover:file:bg-primary/20 transition-all cursor-pointer" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-on-surface mb-2">Title</label>
                            <input name="title" value={formData.title} onChange={handleChange} required 
                                className="w-full p-4 rounded-xl bg-surface-container focus:outline-none focus:ring-2 focus:ring-primary/50 text-on-surface" placeholder="E.g., Sunset in Tokyo" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-on-surface mb-2">Location</label>
                            <input name="location" value={formData.location} onChange={handleChange} required 
                                className="w-full p-4 rounded-xl bg-surface-container focus:outline-none focus:ring-2 focus:ring-primary/50 text-on-surface" placeholder="Tokyo, Japan" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-on-surface mb-2">Caption</label>
                            <textarea name="caption" value={formData.caption} onChange={handleChange} rows="3" 
                                className="w-full p-4 rounded-xl bg-surface-container focus:outline-none focus:ring-2 focus:ring-primary/50 text-on-surface" placeholder="Describe the vibe..."></textarea>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-on-surface mb-2">Tags (comma separated)</label>
                            <input name="tags" value={formData.tags} onChange={handleChange} 
                                className="w-full p-4 rounded-xl bg-surface-container focus:outline-none focus:ring-2 focus:ring-primary/50 text-on-surface" placeholder="travel, aesthetic, city" />
                        </div>
                        <button type="submit" disabled={loading} className="w-full bg-primary text-white font-black py-4 rounded-xl hover:bg-primary/90 transition-transform active:scale-95 text-lg disabled:opacity-50 mt-4 flex items-center justify-center gap-2">
                            {loading ? 'Publishing...' : 'Upload Media'}
                            {!loading && <span className="material-symbols-outlined">rocket_launch</span>}
                        </button>
                    </form>
                </div>
                
                {/* Image Preview */}
                <div className="md:sticky md:top-24 mt-8 md:mt-0">
                    <h3 className="font-bold text-on-surface-variant mb-4 ml-4">Preview</h3>
                    {preview ? (
                        <div className="bg-white dark:bg-slate-800 rounded-[2rem] overflow-hidden shadow-2xl relative w-full aspect-[4/5] md:aspect-auto md:h-[600px]">
                            {isVideoPreview ? (
                                <video src={preview} className="w-full h-full object-cover" controls muted playsInline />
                            ) : (
                                <img src={preview} alt="Upload Preview" className="w-full h-full object-cover" />
                            )}
                            <div className="absolute bottom-0 w-full bg-gradient-to-t from-black/80 p-6 pt-12">
                                <h3 className="text-white text-2xl font-bold">{formData.title || 'Your Title'}</h3>
                                <p className="text-white/80 text-sm">{formData.location || 'Your Location'}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-surface-container rounded-[2rem] border-2 border-dashed border-outline-variant/30 flex items-center justify-center w-full aspect-[4/5] md:aspect-auto md:h-[600px]">
                            <p className="text-on-surface-variant font-medium">Image preview will appear here</p>
                        </div>
                    )}
                </div>
            </main>
        </Layout>
    );
}
