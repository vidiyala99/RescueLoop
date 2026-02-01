import React, { createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';

const SocketContext = createContext<any>(null);

const WS_URL = 'ws://10.0.2.2:8000/ws'; // Android Emulator
//  const WS_URL = 'http://192.168.1.84:8000/ws'; // Physical Device (Update IP)


export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
    const [socket, setSocket] = useState<WebSocket | null>(null);

    useEffect(() => {
        const ws = new WebSocket(WS_URL);

        ws.onopen = () => {
            console.log('Connected to WebSocket');
        };

        ws.onmessage = (e) => {
            try {
                const message = JSON.parse(e.data);
                console.log("WS Message:", message);
                if (message.type === 'BATCH_POSTED') {
                    // In a real app we might update a query cache (TanStack Query)
                    // For now just alert
                    Alert.alert("New Food Batch!", `${message.data.description} at ${message.data.location}`);
                }
            } catch (err) {
                console.error("WS Parse Error", err);
            }
        };

        ws.onclose = (e) => {
            console.log('WebSocket disconnected', e.reason);
        };

        ws.onerror = (e) => {
            console.log("WebSocket error", e);
        }

        setSocket(ws);

        return () => {
            ws.close();
        };
    }, []);

    return (
        <SocketContext.Provider value={{ socket }}>
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = () => useContext(SocketContext);
