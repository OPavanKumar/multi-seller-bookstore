import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authAPI } from '../../services/api';
import { useUser } from '../../context/UserContext';
import { globalStyles, colors, spacing } from '../../styles/globalStyles';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useUser();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.login({ email, password });
      const { user, token } = response.data;
      
      await login(user, token);
      Alert.alert('Success', 'Login successful!');
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Login failed. Please try again.';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={globalStyles.safeArea}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={globalStyles.flex1}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View style={globalStyles.centerContainer}>
            <View style={{ width: '90%', maxWidth: 400 }}>
              <Text style={[globalStyles.textCenter, { fontSize: 32, fontWeight: 'bold', marginBottom: spacing.xl, color: colors.primary }]}>
                BookStore
              </Text>
              <Text style={[globalStyles.textCenter, { fontSize: 24, fontWeight: '600', marginBottom: spacing.xl, color: colors.dark }]}>
                Welcome Back
              </Text>

              <TextInput
                style={globalStyles.input}
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <TextInput
                style={globalStyles.input}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />

              <TouchableOpacity
                style={[globalStyles.button, { marginTop: spacing.lg }]}
                onPress={handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={colors.white} />
                ) : (
                  <Text style={globalStyles.buttonText}>Login</Text>
                )}
              </TouchableOpacity>

              <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg }}>
                <Text style={{ color: colors.gray }}>Don't have an account? </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                  <Text style={{ color: colors.primary, fontWeight: '600' }}>Sign Up</Text>
                </TouchableOpacity>
              </View>

              <View style={{ marginTop: spacing.xl, padding: spacing.md, backgroundColor: colors.light, borderRadius: 8 }}>
                <Text style={{ fontSize: 12, color: colors.gray, textAlign: 'center', marginBottom: spacing.sm }}>
                  Demo Credentials:
                </Text>
                <Text style={{ fontSize: 12, color: colors.dark, textAlign: 'center' }}>
                  Buyer: buyer@example.com / password123
                </Text>
                <Text style={{ fontSize: 12, color: colors.dark, textAlign: 'center' }}>
                  Seller: seller@example.com / password123
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default LoginScreen;