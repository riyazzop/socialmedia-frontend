import { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import CommentSection from './CommentSection';
import './PostCard.css';

function PostCard({ post, onLikeUpdate, onCommentAdded, onPostDeleted }) {
  const [showComments, setShowComments] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  
  const { user, isAuthenticated } = useAuth();

  const isLiked = user && post.likes.includes(user.id);
  const isOwner = user && post.userId === user.id;

  const formatDate = (date) => {
    const now = new Date();
    const d = new Date(date);
    const diff = Math.floor((now - d) / 1000);

    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      alert('Please login to like posts');
      return;
    }
    if (likeLoading) return;
    
    setLikeLoading(true);
    try {
      const res = await api.post(`/posts/${post._id}/like`);
      if (res.data.success) {
        onLikeUpdate(post._id, res.data.data.likes);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLikeLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this post?')) return;
    
    setDeleteLoading(true);
    try {
      const res = await api.delete(`/posts/${post._id}`);
      if (res.data.success) {
        onPostDeleted(post._id);
      }
    } catch (err) {
      alert('Failed to delete');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <article className="post-card card">
      <header className="post-header">
        <div className="post-avatar">{post.username.charAt(0).toUpperCase()}</div>
        <div className="post-meta">
          <span className="post-username">@{post.username}</span>
          <span className="post-timestamp">{formatDate(post.createdAt)}</span>
        </div>
        {isOwner && (
          <button onClick={handleDelete} className="btn btn-ghost post-delete-btn" disabled={deleteLoading} title="Delete">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
            </svg>
          </button>
        )}
      </header>

      <div className="post-content">
        {post.textContent && <p className="post-text">{post.textContent}</p>}
        {post.imageUrl && <img src={post.imageUrl} alt="Post" className="post-image" loading="lazy" />}
      </div>

      <footer className="post-actions">
        <button onClick={handleLike} className={`post-action-btn ${isLiked ? 'liked' : ''}`} disabled={likeLoading}>
          <svg viewBox="0 0 24 24" fill={isLiked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
          <span>{post.likes.length}</span>
        </button>

        <button onClick={() => setShowComments(!showComments)} className={`post-action-btn ${showComments ? 'active' : ''}`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          <span>{post.comments.length}</span>
        </button>
      </footer>

      {showComments && (
        <CommentSection postId={post._id} comments={post.comments} onCommentAdded={onCommentAdded} />
      )}
    </article>
  );
}

export default PostCard;
