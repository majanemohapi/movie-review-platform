import React, { useState } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';

export default function AddReview() {
  const location = useLocation();
  const navigate = useNavigate();

  // Read URL parameters
  const params = new URLSearchParams(location.search);
  const movieId = params.get('movieId');
  const movieTitle = params.get('movieTitle');

  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [userName, setUserName] = useState('Demo User');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!movieId) {
      setError('No movie selected.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await axios.post(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000'}/api/reviews`, {
        movieId,
        movieTitle: decodeURIComponent(movieTitle),
        rating: Number(rating),
        text,
        userName,
        userId: 'demo' // Change later with login
      });

      // Go back to movie details
      navigate(`/movie/${movieId}`);
    } catch (err) {
      setError('Failed to submit review. Is backend running?');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <h1 className="mb-4">Add Review</h1>

      <div className="card mb-4">
        <div className="card-body">
          <p className="mb-0">
            <strong>Movie:</strong>{' '}
            {movieId && movieTitle ? (
              <span className="text-primary">{decodeURIComponent(movieTitle)}</span>
            ) : (
              <span className="text-danger">(no movie selected)</span>
            )}
          </p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Rating</label>
          <select
            className="form-select"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            required
          >
            {[5, 4, 3, 2, 1].map(n => (
              <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>
            ))}
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Review</label>
          <textarea
            className="form-control"
            rows="5"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write your thoughts..."
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Your Name</label>
          <input
            type="text"
            className="form-control"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn-success btn-lg"
          disabled={loading || !movieId}
        >
          {loading ? 'Submitting...' : 'Submit Review'}
        </button>
      </form>
    </div>
  );
}