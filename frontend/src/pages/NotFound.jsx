import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
    <div className="text-center">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="text-gray-400 mt-2">The page you are looking for doesn't exist.</p>
      <Link to="/" className="inline-block mt-4 px-4 py-2 bg-blue-600 rounded-lg">Go Home</Link>
    </div>
  </div>
);

export default NotFound;
