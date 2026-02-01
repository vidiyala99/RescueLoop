import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ImageBackground } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { Link, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';


export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [emailError, setEmailError] = useState('');

    const { login } = useAuth();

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

    const handleLogin = async () => {
        setError(''); // Clear previous errors
        if (emailError) {
            setError("Please fix the email errors before continuing.");
            return;
        }
        if (!email || !password) {
            setError("Please enter both email and password.");
            return;
        }

        setIsSubmitting(true);
        try {
            await login(email, password);
        } catch (e: any) {
            let msg = "Invalid email or password.";
            if (e.response?.data?.detail) {
                const detail = e.response.data.detail;
                if (Array.isArray(detail)) {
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

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <ImageBackground
                source={{ uri: 'https://images.unsplash.com/photo-1543353071-873f17a7a088?q=80&w=1000&auto=format&fit=crop' }}
                style={styles.background}
                resizeMode="cover"
            >
                <View style={styles.overlay} />

                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={styles.keyboardView}
                >
                    <View style={styles.contentContainer}>
                        <Text style={styles.brandTitle}>RescueLoop</Text>
                        <Text style={styles.tagline}>Nourish.</Text>
                        <Text style={styles.taglineSub}>Don't Waste.</Text>

                        <View style={styles.formContainer}>
                            {error ? (
                                <View style={styles.errorContainer}>
                                    <Text style={styles.errorText}>{error}</Text>
                                </View>
                            ) : null}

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

                            <TouchableOpacity
                                style={styles.button}
                                onPress={handleLogin}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <ActivityIndicator color="#1a1a1a" />
                                ) : (
                                    <Text style={styles.buttonText}>LOGIN</Text>
                                )}
                            </TouchableOpacity>

                            <View style={styles.footer}>
                                <Link href="/(auth)/register" asChild>
                                    <TouchableOpacity>
                                        <Text style={styles.linkText}>Create an Account</Text>
                                    </TouchableOpacity>
                                </Link>
                            </View>
                        </View>
                    </View>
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
        backgroundColor: 'rgba(0,0,0,0.5)', // Darken background for text readability
    },
    keyboardView: {
        flex: 1,
        justifyContent: 'flex-end',
        paddingBottom: 50,
    },
    contentContainer: {
        paddingHorizontal: 30,
    },
    brandTitle: {
        fontSize: 42,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: -1,
        marginBottom: 0,
    },
    tagline: {
        fontSize: 42,
        fontWeight: '300',
        color: '#fff',
        letterSpacing: -1,
    },
    taglineSub: {
        fontSize: 42,
        fontWeight: '300',
        color: 'rgba(255,255,255,0.7)',
        letterSpacing: -1,
        marginBottom: 40,
    },
    formContainer: {
        width: '100%',
    },
    inputWrapper: {
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.3)',
        marginBottom: 0,
        marginTop: 20
    },
    input: {
        paddingVertical: 15,
        fontSize: 18,
        color: '#fff',
        fontWeight: '500',
    },
    button: {
        marginTop: 40,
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
        textDecorationLine: 'underline',
    },
    errorContainer: {
        backgroundColor: 'rgba(220, 38, 38, 0.8)', // vivid red with opacity
        padding: 15,
        borderRadius: 12,
        marginBottom: 10,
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
        marginTop: 5,
        fontWeight: '600'
    }
});
