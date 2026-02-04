// context/AuthContext.jsx
// Global Authentication State Management with Tab-Specific Sessions
import React, { createContext, useState, useContext, useEffect } from 'react';
import apiClient from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    // Initialize auth state from sessionStorage (tab-specific) on mount
    useEffect(() => {
        initializeAuth();
    }, []);

    const initializeAuth = async () => {
        try {
            // ✅ Use sessionStorage for tab-specific authentication
            const token = sessionStorage.getItem('token');
            const userData = sessionStorage.getItem('user');

            if (token && userData) {
                // Verify token with backend
                try {
                    const response = await apiClient.get('/api/auth/verify');
                    if (response.data.success) {
                        setUser(response.data.user);
                        setIsAuthenticated(true);
                        console.log('✅ Auth verified for this tab:', response.data.user.role);
                    } else {
                        throw new Error('Verification failed');
                    }
                } catch (verifyError) {
                    console.error('❌ Token verification failed:', verifyError);
                    clearAuth();
                }
            } else {
                console.log('⚠️ No auth data found in this tab');
                setIsAuthenticated(false);
            }
        } catch (error) {
            console.error('❌ Auth initialization error:', error);
            clearAuth();
        } finally {
            setLoading(false);
        }
    };

    const login = async (username, password, role) => {
        try {
            setLoading(true);

            const response = await apiClient.post('/api/auth/login', {
                username,
                password,
                role
            });

            if (response.data.success) {
                const { token, user: userData } = response.data;

                // ✅ Store in sessionStorage (tab-specific, not shared across tabs)
                sessionStorage.setItem('token', token);
                sessionStorage.setItem('user', JSON.stringify(userData));

                // For SCHOOL, Class Teacher, and Subject Teacher roles, store schoolId
                if (userData.role === 'SCHOOL' || userData.role === 'Class Teacher' || userData.role === 'Subject Teacher') {
                    sessionStorage.setItem('schoolId', userData.schoolId || userData.id);
                }

                // Update state
                setUser(userData);
                setIsAuthenticated(true);

                console.log('✅ Login successful in this tab:', userData.role);

                return { success: true, user: userData };
            } else {
                return {
                    success: false,
                    message: response.data.message || 'Login failed'
                };
            }
        } catch (error) {
            console.error('❌ Login error:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Login failed. Please try again.'
            };
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        clearAuth();
        console.log('✅ Logout successful from this tab');
        window.location.href = '/login';
    };

    const clearAuth = () => {
        // ✅ Clear sessionStorage (tab-specific)
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
        sessionStorage.removeItem('schoolId');
        setUser(null);
        setIsAuthenticated(false);
    };

    const updateUser = (updatedData) => {
        const updatedUser = { ...user, ...updatedData };
        setUser(updatedUser);
        // ✅ Update sessionStorage
        sessionStorage.setItem('user', JSON.stringify(updatedUser));
    };

    const getSchoolId = () => {
        // For SCHOOL role, use user.id
        if (user?.role === 'SCHOOL') {
            return user.id;
        }
        // For Class Teacher and Subject Teacher, use user.schoolId
        if (user?.role === 'Class Teacher' || user?.role === 'Subject Teacher') {
            return user.schoolId || sessionStorage.getItem('schoolId');
        }
        // Fallback to sessionStorage
        return sessionStorage.getItem('schoolId') || null;
    };

    const value = {
        user,
        login,
        logout,
        updateUser,
        getSchoolId,
        isAuthenticated,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

// ✅ Custom hook for easy access to auth context
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export default AuthContext;
