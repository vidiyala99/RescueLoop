import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ImageBackground, ScrollView } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function Register() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [role, setRole] = useState<'DONOR' | 'RECIPIENT' | 'VOLUNTEER'>('DONOR');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [emailError, setEmailError] = useState('');


    const { register } = useAuth();

    const handleEmailChange = (text: string) => {
        setEmail(text);
        if (text.length > 0) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(text)) {
                setEmailError('Please enter a valid email address');
            } else {
                setEmailError('');
            }
        } else {
            setEmailError('');
        }
    };

    const handleRegister = async () => {
        setError('');
        if (emailError) {
            setError("Please fix the email errors before continuing.");
            return;
        }
        if (!email || !password || !fullName) {
            setError("Please fill in all fields.");
            return;
        }

        setIsSubmitting(true);
        try {
            await register(email, password, role, fullName);
        } catch (e: any) {
            let msg = "Could not register user.";
            if (e.response?.data?.detail) {
                const detail = e.response.data.detail;
                if (Array.isArray(detail)) {
                    // FastAPI validation error
                    msg = detail.map((err: any) => err.msg).join('\n');
                } else if (typeof detail === 'string') {
                    msg = detail;
                }
            }
            setError(msg);
        } finally {
            setIsSubmitting(false);
        }

    };

    const RoleButton = ({ value, label }: { value: string, label: string }) => (
        <TouchableOpacity
            style={[styles.roleButton, role === value && styles.roleButtonActive]}
            onPress={() => setRole(value as any)}
        >
            <Text style={[styles.roleButtonText, role === value && styles.roleButtonTextActive]}>{label}</Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <ImageBackground
                source={{ uri: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?q=80&w=1000&auto=format&fit=crop' }}
                style={styles.background}
                resizeMode="cover"
            >
                <View style={styles.overlay} />

                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={styles.keyboardView}
                >
                    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                        <Text style={styles.headerText}>Join RescueLoop.</Text>

                        {error ? (
                            <View style={styles.errorContainer}>
                                <Text style={styles.errorText}>{error}</Text>
                            </View>
                        ) : null}

                        <View style={styles.inputWrapper}>
                            <TextInput
                                placeholder="Full Name"
                                placeholderTextColor="rgba(255,255,255,0.6)"
                                value={fullName}
                                onChangeText={setFullName}
                                style={styles.input}
                            />
                        </View>

                        <View style={styles.inputWrapper}>
                            <TextInput
                                placeholder="Email"
                                placeholderTextColor="rgba(255,255,255,0.6)"
                                value={email}
                                onChangeText={handleEmailChange}
                                style={styles.input}
                                autoCapitalize="none"
                                keyboardType="email-address"
                            />
                        </View>
                        {emailError ? <Text style={styles.fieldError}>{emailError}</Text> : null}

                        <View style={styles.inputWrapper}>
                            <TextInput
                                placeholder="Password"
                                placeholderTextColor="rgba(255,255,255,0.6)"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                                style={styles.input}
                            />
                        </View>

                        <View style={styles.roleContainer}>
                            <Text style={styles.roleLabel}>I am a:</Text>
                            <View style={styles.rolesRow}>
                                <RoleButton value="DONOR" label="Donor" />
                                <RoleButton value="RECIPIENT" label="Recipient" />
                                <RoleButton value="VOLUNTEER" label="Volunteer" />
                            </View>
                        </View>

                        <TouchableOpacity
                            style={styles.button}
                            onPress={handleRegister}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <ActivityIndicator color="#1a1a1a" />
                            ) : (
                                <Text style={styles.buttonText}>SIGN UP</Text>
                            )}
                        </TouchableOpacity>

                        <View style={styles.footer}>
                            <Link href="/(auth)/login" asChild>
                                <TouchableOpacity>
                                    <Text style={styles.linkText}>Back to Login</Text>
                                </TouchableOpacity>
                            </Link>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </ImageBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    background: {
        flex: 1,
        justifyContent: 'center',
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.6)',
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 30,
        paddingBottom: 40,
    },
    headerText: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 40,
        marginTop: 60,
    },
    inputWrapper: {
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.3)',
        marginBottom: 5,
        marginTop: 20
    },
    input: {
        paddingVertical: 12,
        fontSize: 18,
        color: '#fff',
        fontWeight: '500',
    },
    roleContainer: {
        marginTop: 30,
        marginBottom: 30,
    },
    roleLabel: {
        color: 'rgba(255,255,255,0.8)',
        marginBottom: 10,
        fontSize: 14,
    },
    rolesRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
    },
    roleButton: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
        alignItems: 'center',
    },
    roleButtonActive: {
        backgroundColor: '#fff',
        borderColor: '#fff',
    },
    roleButtonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    roleButtonTextActive: {
        color: '#000',
    },
    button: {
        backgroundColor: '#fff',
        borderRadius: 30,
        paddingVertical: 16,
        alignItems: 'center',
    },
    buttonText: {
        color: '#000',
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    footer: {
        marginTop: 30,
        alignItems: 'center',
    },
    linkText: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 14,
    },
    errorContainer: {
        backgroundColor: 'rgba(220, 38, 38, 0.8)', // vivid red with opacity
        padding: 15,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 100, 100, 0.5)',
    },
    errorText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },
    fieldError: {
        color: '#FF6B6B',
        fontSize: 12,
        marginTop: 2,
        fontWeight: '600'
    }
});
