import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import PostCard from './PostCard';
import { useAuth } from '../context/AuthContext';
import './Feed.css';

function Feed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/posts');
      if (res.data.success) {
        setPosts(res.data.data.posts);
      } else {
        setError('Failed to load posts');
      }
    } catch (err) {
      setError('Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const handleLikeUpdate = (postId, newLikes) => {
    setPosts(prev => prev.map(p => p._id === postId ? { ...p, likes: newLikes } : p));
  };

  const handleCommentAdded = (postId, newComment) => {
    setPosts(prev => prev.map(p => p._id === postId ? { ...p, comments: [...p.comments, newComment] } : p));
  };

  const handlePostDeleted = (postId) => {
    setPosts(prev => prev.filter(p => p._id !== postId));
  };

  if (loading) {
    return (
      <div className="feed-page">
        <div className="container">
          <div className="loading-container"><div className="loading-spinner"></div></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="feed-page">
        <div className="container">
          <div className="error-message">{error}</div>
          <button onClick={fetchPosts} className="btn btn-primary" style={{ marginTop: '16px' }}>Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="feed-page">
      <div className="container">
        <div className="feed-header">
          <h1 className="feed-title">Feed</h1>
          {isAuthenticated && (
            <Link to="/create" className="btn btn-primary">
              <svg className="btn-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
              </svg>
              New Post
            </Link>
          )}
        </div>

        {posts.length === 0 ? (
          <div className="feed-empty">
            <svg className="feed-empty-icon" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
            </svg>
            <h3>No posts yet</h3>
            <p>Be the first to share something!</p>
            {isAuthenticated ? (
              <Link to="/create" className="btn btn-primary">Create Post</Link>
            ) : (
              <Link to="/signup" className="btn btn-primary">Sign Up to Post</Link>
            )}
          </div>
        ) : (
          <div className="feed-posts">
            {posts.map(post => (
              <PostCard
                key={post._id}
                post={post}
                onLikeUpdate={handleLikeUpdate}
                onCommentAdded={handleCommentAdded}
                onPostDeleted={handlePostDeleted}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Feed;
