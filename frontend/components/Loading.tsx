'use client';
import React from 'react';

interface LoadingProps {
  message?: string;
  error?: string | null;
}

export function Loading({ message = 'Loading…', error }: LoadingProps) {
  if (error) {
    return (
      <div className="loading-error" role="alert">
        <span className="loading-error-title">Could not load data from the API</span>
        <span className="loading-error-detail">
          {error}. Check that the backend is running (<code>npm run dev</code> in the repository root,
          port 8080).
        </span>
      </div>
    );
  }
  return (
    <div className="loading-state" role="status">
      <span className="loading-spinner" />
      <span>{message}</span>
    </div>
  );
}
