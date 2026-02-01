import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import axios from 'axios';

const AuthContext = createContext<any>(null);

const API_URL = 'http://10.0.2.2:8000'; // For Android Emulator
// const API_URL = 'http://localhost:8000'; // For iOS Simulator


export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        checkUser();
    }, []);

    const checkUser = async () => {
        try {
            const token = await SecureStore.getItemAsync('token');
            if (token) {
                // Verify token with backend or decode it
                // For now just assuming valid if exists, but ideally call /auth/me
                try {
                    const response = await axios.get(`${API_URL}/auth/me`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    setUser(response.data);
                } catch (e) {
                    await SecureStore.deleteItemAsync('token');
                    setUser(null);
                }
            }
        } catch (e) {
            console.log(e);
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (email: string, password: string) => {
        try {
            const formData = new FormData();
            formData.append('username', email);
            formData.append('password', password);

            const response = await axios.post(`${API_URL}/auth/token`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            const { access_token } = response.data;
            await SecureStore.setItemAsync('token', access_token);

            // Get user details
            const userRes = await axios.get(`${API_URL}/auth/me`, {
                headers: { Authorization: `Bearer ${access_token}` }
            });
            setUser(userRes.data);
        } catch (e: any) {
            console.log("Login failed", e.response?.status);
            throw e;
        }

    };

    const register = async (email: string, password: string, role: string, fullName: string) => {
        try {
            await axios.post(`${API_URL}/auth/register`, {
                email,
                password,
                role,
                full_name: fullName
            });
            // Auto login after register
            await login(email, password);
        } catch (e) {
            console.error(e);
            throw e;
        }
    }

    const logout = async () => {
        await SecureStore.deleteItemAsync('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
