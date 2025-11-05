import React, { useState, useEffect } from 'react';
import { getSwappableSlots, getEvents, createSwapRequest } from '../api';

const Marketplace = () => {
  const [slots, setSlots] = useState([]);
  const [mySlots, setMySlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [slotsResponse, myEventsResponse] = await Promise.all([
        getSwappableSlots(),
        getEvents()
      ]);
      setSlots(slotsResponse.data);
      setMySlots(myEventsResponse.data.filter(e => e.status === 'SWAPPABLE'));
    } catch (err) {
      setError('Failed to load slots');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestSwap = (slot) => {
    setSelectedSlot(slot);
    setShowModal(true);
    setError('');
    setSuccess('');
  };

  const handleSwapRequest = async (mySlotId) => {
    try {
      await createSwapRequest({
        mySlotId,
        theirSlotId: selectedSlot._id
      });
      setSuccess('Swap request sent successfully!');
      setShowModal(false);
      fetchData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send swap request');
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
      <h2>Available Slots Marketplace</h2>
      
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="events-list">
        {slots.length === 0 ? (
          <div className="empty-state">
            <p>No swappable slots available at the moment.</p>
          </div>
        ) : (
          slots.map((slot) => (
            <div key={slot._id} className="event-card">
              <h3>{slot.title}</h3>
              <div className="event-time">
                {formatDateTime(slot.startTime)} - {formatDateTime(slot.endTime)}
              </div>
              <div className="event-owner">
                Owner: {slot.userId?.name} ({slot.userId?.email})
              </div>
              <div className="event-actions">
                <button
                  className="btn btn-small btn-success"
                  onClick={() => handleRequestSwap(slot)}
                >
                  Request Swap
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && selectedSlot && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Select Your Slot to Offer</h3>
            <p style={{ marginBottom: '1rem', color: '#7f8c8d' }}>
              You are requesting: <strong>{selectedSlot.title}</strong>
            </p>
            {mySlots.length === 0 ? (
              <div className="empty-state">
                <p>You don't have any swappable slots. Mark a slot as swappable in your calendar first.</p>
              </div>
            ) : (
              <div>
                {mySlots.map((slot) => (
                  <div key={slot._id} className="event-card">
                    <h3>{slot.title}</h3>
                    <div className="event-time">
                      {formatDateTime(slot.startTime)} - {formatDateTime(slot.endTime)}
                    </div>
                    <div className="event-actions">
                      <button
                        className="btn btn-small btn-success"
                        onClick={() => handleSwapRequest(slot._id)}
                      >
                        Offer This Slot
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-small btn-secondary"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Marketplace;
