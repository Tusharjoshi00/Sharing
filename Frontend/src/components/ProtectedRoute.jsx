// components/ProtectedRoute.jsx
// Route wrapper for authentication and role-based access control
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
    const { isAuthenticated, user, loading } = useAuth();

    // Show loading spinner while checking auth
    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh'
            }}>
                <div>Loading...</div>
            </div>
        );
    }

    // Redirect to login if not authenticated
    if (!isAuthenticated) {
        console.log('🔒 Not authenticated - Redirecting to login');
        return <Navigate to="/login" replace />;
    }

    // Check role-based access if roles are specified
    if (allowedRoles.length > 0 && user) {
        if (!allowedRoles.includes(user.role)) {
            console.log(`🚫 Access denied - Required: ${allowedRoles.join(', ')}, User: ${user.role}`);
            return (
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    height: '100vh',
                    gap: '1rem'
                }}>
                    <h2>Access Denied</h2>
                    <p>You do not have permission to access this page.</p>
                    <p>Required role: {allowedRoles.join(' or ')}</p>
                    <button onClick={() => window.history.back()}>Go Back</button>
                </div>
            );
        }
    }

    // User is authenticated and has proper role
    return children;
};

export default ProtectedRoute;
