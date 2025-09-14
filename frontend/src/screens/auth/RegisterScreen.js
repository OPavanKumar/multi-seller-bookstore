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
import { Picker } from '@react-native-picker/picker';
import { authAPI } from '../../services/api';
import { useUser } from '../../context/UserContext';
import { globalStyles, colors, spacing } from '../../styles/globalStyles';

const RegisterScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('buyer');
  const [loading, setLoading] = useState(false);
  const { login } = useUser();

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.register({
        name,
        email,
        password,
        role,
      });
      
      const { user, token } = response.data;
      await login(user, token);
      Alert.alert('Success', 'Account created successfully!');
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Registration failed. Please try again.';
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
              <Text style={[globalStyles.textCenter, { fontSize: 32, fontWeight: 'bold', marginBottom: spacing.lg, color: colors.primary }]}>
                BookStore
              </Text>
              <Text style={[globalStyles.textCenter, { fontSize: 24, fontWeight: '600', marginBottom: spacing.xl, color: colors.dark }]}>
                Create Account
              </Text>

              <TextInput
                style={globalStyles.input}
                placeholder="Full Name"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                autoCorrect={false}
              />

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

              <TextInput
                style={globalStyles.input}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />

              <View style={[globalStyles.input, { paddingVertical: 0 }]}>
                <Picker
                  selectedValue={role}
                  onValueChange={setRole}
                  style={{ height: 50 }}
                >
                  <Picker.Item label="Buyer" value="buyer" />
                  <Picker.Item label="Seller" value="seller" />
                </Picker>
              </View>

              <TouchableOpacity
                style={[globalStyles.button, { marginTop: spacing.lg }]}
                onPress={handleRegister}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={colors.white} />
                ) : (
                  <Text style={globalStyles.buttonText}>Create Account</Text>
                )}
              </TouchableOpacity>

              <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg }}>
                <Text style={{ color: colors.gray }}>Already have an account? </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                  <Text style={{ color: colors.primary, fontWeight: '600' }}>Sign In</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default RegisterScreen;