import React, { useState, useEffect } from 'react';
import { getEvents, createEvent, updateEvent, deleteEvent } from '../api';

const Dashboard = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    startTime: '',
    endTime: ''
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await getEvents();
      setEvents(response.data);
    } catch (err) {
      setError('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createEvent(formData);
      setFormData({ title: '', startTime: '', endTime: '' });
      setShowModal(false);
      fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create event');
    }
  };

  const handleStatusChange = async (eventId, newStatus) => {
    try {
      await updateEvent(eventId, { status: newStatus });
      fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update event');
    }
  };

  const handleDelete = async (eventId) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await deleteEvent(eventId);
        fetchEvents();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete event');
      }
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
      <div className="page-header">
        <h2>My Calendar</h2>
        <button className="btn btn-small" onClick={() => setShowModal(true)}>
          + Add Event
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="events-list">
        {events.length === 0 ? (
          <div className="empty-state">
            <p>No events yet. Create your first event!</p>
          </div>
        ) : (
          events.map((event) => (
            <div key={event._id} className="event-card">
              <h3>{event.title}</h3>
              <div className="event-time">
                {formatDateTime(event.startTime)} - {formatDateTime(event.endTime)}
              </div>
              <span className={`event-status status-${event.status.toLowerCase().replace('_', '-')}`}>
                {event.status}
              </span>
              <div className="event-actions">
                {event.status === 'BUSY' && (
                  <button
                    className="btn btn-small btn-success"
                    onClick={() => handleStatusChange(event._id, 'SWAPPABLE')}
                  >
                    Make Swappable
                  </button>
                )}
                {event.status === 'SWAPPABLE' && (
                  <button
                    className="btn btn-small btn-secondary"
                    onClick={() => handleStatusChange(event._id, 'BUSY')}
                  >
                    Remove from Swappable
                  </button>
                )}
                {event.status !== 'SWAP_PENDING' && (
                  <button
                    className="btn btn-small btn-danger"
                    onClick={() => handleDelete(event._id)}
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Create New Event</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Start Time</label>
                <input
                  type="datetime-local"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>End Time</label>
                <input
                  type="datetime-local"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn btn-small">
                  Create Event
                </button>
                <button
                  type="button"
                  className="btn btn-small btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
