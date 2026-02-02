import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import './CreatePost.css';

function CreatePost() {
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const fileRef = useRef(null);
  const navigate = useNavigate();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Select an image file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('Image must be under 5MB');
        return;
      }
      setImage(file);
      setError('');
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImage(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!text.trim() && !image) {
      setError('Add text or an image');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      if (text.trim()) formData.append('textContent', text.trim());
      if (image) formData.append('image', image);

      const res = await api.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        navigate('/');
      } else {
        setError(res.data.message || 'Failed to create post');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-post-page">
      <div className="create-post-card card">
        <div className="create-post-header">
          <h1 className="create-post-title">Create Post</h1>
          <p className="create-post-subtitle">Share what's on your mind</p>
        </div>

        <form onSubmit={handleSubmit} className="create-post-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label htmlFor="text" className="form-label">What's happening?</label>
            <textarea
              id="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="form-input form-textarea"
              placeholder="Write something..."
              maxLength={2000}
              disabled={loading}
            />
            <div className="char-count">{text.length}/2000</div>
          </div>

          <div className="form-group">
            <label className="form-label">Add Image (optional)</label>
            
            {preview ? (
              <div className="image-preview-container">
                <img src={preview} alt="Preview" className="image-preview" />
                <button type="button" onClick={removeImage} className="image-remove-btn" disabled={loading}>
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                  </svg>
                </button>
              </div>
            ) : (
              <div className="image-upload-area" onClick={() => fileRef.current?.click()}>
                <svg className="upload-icon" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 7v2.99s-1.99.01-2 0V7h-3s.01-1.99 0-2h3V2h2v3h3v2h-3zm-3 4V8h-3V5H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-8h-3zM5 19l3-4 2 3 3-4 4 5H5z"/>
                </svg>
                <span>Click to upload an image</span>
                <span className="upload-hint">PNG, JPG, GIF up to 5MB</span>
              </div>
            )}
            
            <input type="file" ref={fileRef} onChange={handleImageChange} accept="image/*" className="visually-hidden" disabled={loading} />
          </div>

          <div className="create-post-actions">
            <button type="button" onClick={() => navigate('/')} className="btn btn-secondary" disabled={loading}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading || (!text.trim() && !image)}>
              {loading ? 'Posting...' : 'Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreatePost;
