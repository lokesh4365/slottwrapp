import React, { useState, useEffect } from 'react';
import { getSwapRequests, respondToSwap } from '../api';

const Requests = () => {
  const [requests, setRequests] = useState({ incoming: [], outgoing: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await getSwapRequests();
      setRequests(response.data);
    } catch (err) {
      setError('Failed to load swap requests');
    } finally {
      setLoading(false);
    }
  };

  const handleResponse = async (requestId, accept) => {
    try {
      await respondToSwap(requestId, accept);
      setSuccess(accept ? 'Swap accepted successfully!' : 'Swap rejected');
      fetchRequests();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to respond to swap');
    }
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="container">
      <h2>Swap Requests</h2>
      
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="events-list">
        <h3>Incoming Requests</h3>
        {requests.incoming.length === 0 ? (
          <div className="empty-state">
            <p>No incoming swap requests.</p>
          </div>
        ) : (
          requests.incoming.map((request) => (
            <div key={request._id} className="event-card">
              <h3>Swap Request from {request.requesterId?.name}</h3>
              <div style={{ marginTop: '0.5rem' }}>
                <div><strong>They offer:</strong> {request.requesterSlotId?.title}</div>
                <div className="event-time">
                  {formatDateTime(request.requesterSlotId?.startTime)} - {formatDateTime(request.requesterSlotId?.endTime)}
                </div>
              </div>
              <div style={{ marginTop: '0.5rem' }}>
                <div><strong>For your:</strong> {request.targetSlotId?.title}</div>
                <div className="event-time">
                  {formatDateTime(request.targetSlotId?.startTime)} - {formatDateTime(request.targetSlotId?.endTime)}
                </div>
              </div>
              <span className={`event-status status-${request.status.toLowerCase()}`}>
                {request.status}
              </span>
              {request.status === 'PENDING' && (
                <div className="event-actions">
                  <button
                    className="btn btn-small btn-success"
                    onClick={() => handleResponse(request._id, true)}
                  >
                    Accept
                  </button>
                  <button
                    className="btn btn-small btn-danger"
                    onClick={() => handleResponse(request._id, false)}
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="events-list" style={{ marginTop: '2rem' }}>
        <h3>Outgoing Requests</h3>
        {requests.outgoing.length === 0 ? (
          <div className="empty-state">
            <p>No outgoing swap requests.</p>
          </div>
        ) : (
          requests.outgoing.map((request) => (
            <div key={request._id} className="event-card">
              <h3>Swap Request to {request.targetUserId?.name}</h3>
              <div style={{ marginTop: '0.5rem' }}>
                <div><strong>You offered:</strong> {request.requesterSlotId?.title}</div>
                <div className="event-time">
                  {formatDateTime(request.requesterSlotId?.startTime)} - {formatDateTime(request.requesterSlotId?.endTime)}
                </div>
              </div>
              <div style={{ marginTop: '0.5rem' }}>
                <div><strong>For their:</strong> {request.targetSlotId?.title}</div>
                <div className="event-time">
                  {formatDateTime(request.targetSlotId?.startTime)} - {formatDateTime(request.targetSlotId?.endTime)}
                </div>
              </div>
              <span className={`event-status status-${request.status.toLowerCase()}`}>
                {request.status}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Requests;
