import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="container" style={{ textAlign: 'center', marginTop: '50px' }}>
      <h1 style={{ fontSize: '3rem', color: '#2c3e50', marginBottom: '1rem' }}>
        Welcome to SlotSwapper
      </h1>
      <p style={{ fontSize: '1.3rem', color: '#7f8c8d', marginBottom: '2rem' }}>
        Peer-to-peer time-slot scheduling made easy
      </p>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        <Link to="/login">
          <button className="btn" style={{ width: '150px' }}>Login</button>
        </Link>
        <Link to="/signup">
          <button className="btn btn-success" style={{ width: '150px' }}>Sign Up</button>
        </Link>
      </div>
      <div style={{ marginTop: '3rem', maxWidth: '800px', margin: '3rem auto', textAlign: 'left' }}>
        <h2 style={{ color: '#2c3e50', marginBottom: '1rem' }}>How it works:</h2>
        <ol style={{ fontSize: '1.1rem', lineHeight: '2', color: '#34495e' }}>
          <li>Create an account and add events to your calendar</li>
          <li>Mark busy slots as "swappable" when you want to exchange them</li>
          <li>Browse the marketplace to see other users' swappable slots</li>
          <li>Request to swap one of your slots with theirs</li>
          <li>When they accept, your calendars are automatically updated!</li>
        </ol>
      </div>
    </div>
  );
};

export default Home;
