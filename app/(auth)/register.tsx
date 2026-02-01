import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';

import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'expo-router';

export default function Register() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [role, setRole] = useState('DONOR');

    const { register } = useAuth();
    const router = useRouter();

    const handleRegister = async () => {
        try {
            await register(email, password, role, fullName);
            router.replace('/(tabs)');
        } catch (e) {
            Alert.alert("Registration Failed", "Could not register user");
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Create Account</Text>
            <TextInput
                placeholder="Full Name"
                value={fullName}
                onChangeText={setFullName}
                style={styles.input}
            />
            <TextInput
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                style={styles.input}
                autoCapitalize="none"
            />
            <TextInput
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                style={styles.input}
            />
            {/* Simple role selection for now */}
            <View style={styles.roleContainer}>
                <Text>Role: </Text>
                <Button title="Donor" onPress={() => setRole('DONOR')} color={role === 'DONOR' ? 'blue' : 'gray'} />
                <Button title="Recipient" onPress={() => setRole('RECIPIENT')} color={role === 'RECIPIENT' ? 'blue' : 'gray'} />
                <Button title="Volunteer" onPress={() => setRole('VOLUNTEER')} color={role === 'VOLUNTEER' ? 'blue' : 'gray'} />
            </View>

            <Button title="Register" onPress={handleRegister} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', padding: 20 },
    title: { fontSize: 24, marginBottom: 20, textAlign: 'center' },
    input: { borderWidth: 1, padding: 10, marginVertical: 10, borderRadius: 5 },
    roleContainer: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 10 }
});
