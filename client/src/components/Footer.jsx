import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong>CareerBridge Job Portal</strong> — Built with MongoDB, Express.js, React.js &amp; Node.js
        </div>
        <div style={{ display: 'flex', gap: '1.25rem' }}>
          <Link to="/jobs">Browse Jobs</Link>
          <Link to="/register">Register</Link>
          <Link to="/login">Login</Link>
        </div>
      </div>
    </footer>
  );
}
