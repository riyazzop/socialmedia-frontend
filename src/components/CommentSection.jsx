import { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './CommentSection.css';

function CommentSection({ postId, comments, onCommentAdded }) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { isAuthenticated } = useAuth();

  const formatDate = (date) => {
    const now = new Date();
    const d = new Date(date);
    const diff = Math.floor((now - d) / 1000);

    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    setError('');

    try {
      const res = await api.post(`/posts/${postId}/comment`, { text: text.trim() });
      if (res.data.success) {
        onCommentAdded(postId, res.data.data.comment);
        setText('');
      } else {
        setError(res.data.message || 'Failed to add comment');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add comment');
    } finally {
      setLoading(false);
    }
  };

  const sorted = [...comments].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div className="comment-section">
      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="comment-form">
          {error && <div className="error-message comment-error">{error}</div>}
          <div className="comment-input-wrapper">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a comment..."
              className="form-input comment-input"
              disabled={loading}
              maxLength={500}
            />
            <button type="submit" className="btn btn-primary comment-submit" disabled={loading || !text.trim()}>
              {loading ? <div className="loading-spinner-small"></div> : (
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
              )}
            </button>
          </div>
        </form>
      ) : (
        <p className="comment-login-prompt"><a href="/login">Login</a> to comment</p>
      )}

      <div className="comments-list">
        {sorted.length === 0 ? (
          <p className="no-comments">No comments yet</p>
        ) : (
          sorted.map((c, i) => (
            <div key={c._id || i} className="comment">
              <div className="comment-avatar">{c.username.charAt(0).toUpperCase()}</div>
              <div className="comment-body">
                <div className="comment-header">
                  <span className="comment-username">@{c.username}</span>
                  <span className="comment-time">{formatDate(c.createdAt)}</span>
                </div>
                <p className="comment-text">{c.text}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default CommentSection;
