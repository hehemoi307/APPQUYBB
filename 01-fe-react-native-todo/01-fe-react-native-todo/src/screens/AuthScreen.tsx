import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';
import Toast from 'react-native-toast-message';
import { Ionicons } from '@expo/vector-icons';

const minPasswordLength = 6;

const passwordStrength = (p: string) => {
  if (!p) return { score: 0, label: 'Rỗng' };
  let score = 0;
  if (p.length >= minPasswordLength) score++;
  if (/[A-Z]/.test(p)) score++;
  if (/[0-9]/.test(p)) score++;
  if (/[^A-Za-z0-9]/.test(p)) score++;
  const labels = ['Yếu', 'Trung bình', 'Tốt', 'Rất tốt'];
  return { score, label: labels[Math.max(0, Math.min(labels.length - 1, score - 1))] };
};

const AuthScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [remember, setRemember] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const [showPassword, setShowPassword] = useState(false);

  const onSubmitLogin = async () => {
    if (!email) return Alert.alert('Lỗi', 'Vui lòng nhập email hoặc tên đăng nhập');
    if (!password) return Alert.alert('Lỗi', 'Vui lòng nhập mật khẩu');
    setIsSubmitting(true);
    try {
      // Thử đăng nhập bằng chính chuỗi nhập vào (có thể là username hoặc email)
      let res = await login(email, password);
      // Nếu không thành công và nhập vào là email dạng a@b, thử username phần trước @
      if (!res.success && email.includes('@')) {
        const usernamePart = email.split('@')[0];
        res = await login(usernamePart, password);
      }

      if (res.success) {
        // reset navigation stack to avoid back to auth
        navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
        Toast.show({ type: 'success', text1: 'Đăng nhập', text2: 'Đăng nhập thành công' });
      } else {
        Toast.show({ type: 'error', text1: 'Đăng nhập thất bại', text2: res.error || 'Không thể đăng nhập' });
      }
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Lỗi', text2: 'Lỗi khi đăng nhập' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmitRegister = async () => {
    if (!email) return Alert.alert('Lỗi', 'Vui lòng nhập email');
    if (password.length < minPasswordLength) return Alert.alert('Lỗi', 'Mật khẩu quá ngắn');
    if (password !== confirmPassword) return Alert.alert('Lỗi', 'Mật khẩu không khớp');
    setIsSubmitting(true);
    try {
      const username = email.includes('@') ? email.split('@')[0] : email;
      const fullName = username;
      const res = await register({ username, email, password, fullName });
      if (res.success) {
        navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
        Toast.show({ type: 'success', text1: 'Đăng ký', text2: 'Đăng ký thành công' });
      } else {
        Toast.show({ type: 'error', text1: 'Đăng ký thất bại', text2: res.error || 'Không thể đăng ký' });
      }
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Lỗi', text2: 'Lỗi khi đăng ký' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmitForgot = () => {
    if (!email) return Alert.alert('Lỗi', 'Vui lòng nhập email để đặt lại mật khẩu');
    Alert.alert('Quên mật khẩu', `Yêu cầu đặt lại mật khẩu đã được gửi tới ${email}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <View style={styles.header}>
          <Text style={styles.title}>{mode === 'login' ? 'Đăng nhập' : mode === 'register' ? 'Đăng ký' : 'Quên mật khẩu'}</Text>
          <View style={styles.tabRow}>
            <TouchableOpacity onPress={() => setMode('login')} style={[styles.tab, mode === 'login' && styles.tabActive]}>
              <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>Đăng nhập</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setMode('register')} style={[styles.tab, mode === 'register' && styles.tabActive]}>
              <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>Đăng ký</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setMode('forgot')} style={[styles.tab, mode === 'forgot' && styles.tabActive]}>
              <Text style={[styles.tabText, mode === 'forgot' && styles.tabTextActive]}>Quên mật khẩu</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            ref={emailRef}
            style={styles.input}
            placeholder="name@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            value={email}
            onChangeText={setEmail}
            autoFocus
                  returnKeyType="next"
                  onSubmitEditing={() => {
                    passwordRef.current?.focus();
                  }}
          />

          {mode !== 'forgot' && (
            <>
              <Text style={styles.label}>Mật khẩu</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  ref={passwordRef}
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Mật khẩu"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  autoCapitalize="none"
                  textContentType="password"
                  returnKeyType={mode === 'login' ? 'go' : 'next'}
                  onSubmitEditing={() => {
                    if (mode === 'login') onSubmitLogin();
                  }}
                />
                <TouchableOpacity onPress={() => setShowPassword(s => !s)} style={styles.showPasswordButton} accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}>
                  <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color="#666" />
                </TouchableOpacity>
              </View>

              {mode === 'register' && (
                <>
                  <Text style={styles.label}>Xác nhận mật khẩu</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Xác nhận mật khẩu"
                    secureTextEntry
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    autoCapitalize="none"
                    textContentType="password"
                  />
                  <View style={styles.passwordInfo}>
                    <Text>Độ mạnh: {passwordStrength(password).label}</Text>
                    <Text style={{ marginLeft: 8 }}>Yêu cầu tối thiểu: {minPasswordLength} ký tự</Text>
                  </View>
                </>
              )}
            </>
          )}

          <View style={styles.actions}>
            {mode === 'login' && (
              <TouchableOpacity style={styles.primaryButton} onPress={onSubmitLogin} disabled={isSubmitting}>
                {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Đăng nhập</Text>}
              </TouchableOpacity>
            )}

            {mode === 'register' && (
              <TouchableOpacity style={styles.primaryButton} onPress={onSubmitRegister} disabled={isSubmitting}>
                {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Tạo tài khoản</Text>}
              </TouchableOpacity>
            )}

            {mode === 'forgot' && (
              <TouchableOpacity style={styles.primaryButton} onPress={onSubmitForgot} disabled={isSubmitting}>
                {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Gửi yêu cầu</Text>}
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.link}
              onPress={() => {
                if (mode === 'login') setMode('register');
                else setMode('login');
              }}
            >
              <Text style={styles.linkText}>{mode === 'login' ? 'Bạn chưa có tài khoản? Đăng ký' : 'Bạn đã có tài khoản? Đăng nhập'}</Text>
            </TouchableOpacity>

            {mode === 'login' && (
              <TouchableOpacity style={styles.link} onPress={() => setMode('forgot')}>
                <Text style={styles.linkText}>Quên mật khẩu?</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.socialRow}>
            <Text style={{ textAlign: 'center', color: '#666' }}>Hoặc đăng nhập nhanh bằng</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 8 }}>
              <TouchableOpacity style={styles.socialButton} onPress={() => Alert.alert('Google', 'Chưa tích hợp')}>
                <Text style={styles.socialText}>Google</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.socialButton, { marginLeft: 8 }]} onPress={() => Alert.alert('Facebook', 'Chưa tích hợp')}>
                <Text style={styles.socialText}>Facebook</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  actions: { marginTop: 20 },
  container: { backgroundColor: '#fff', flex: 1 },
  form: { flex: 1, justifyContent: 'flex-start', padding: 20 },
  header: { borderBottomColor: '#eee', borderBottomWidth: 1, padding: 20 },
  input: { borderColor: '#ddd', borderRadius: 6, borderWidth: 1, padding: 12 },
  label: { color: '#333', marginBottom: 6, marginTop: 12 },
  link: { alignItems: 'center', marginTop: 12 },
  linkText: { color: '#2196F3' },
  passwordInfo: { alignItems: 'center', flexDirection: 'row', marginTop: 8 },
  passwordRow: { alignItems: 'center', flexDirection: 'row', marginTop: 8 },
  primaryButton: { alignItems: 'center', backgroundColor: '#2196F3', borderRadius: 8, padding: 14 },
  primaryButtonText: { color: '#fff', fontWeight: '700' },
  showPasswordButton: { marginLeft: 8, padding: 8 },
  socialButton: { backgroundColor: '#f5f5f5', borderRadius: 6, paddingHorizontal: 16, paddingVertical: 10 },
  socialRow: { marginTop: 30 },
  socialText: { color: '#333' },
  tab: { borderRadius: 6, paddingHorizontal: 12, paddingVertical: 8 },
  tabActive: { backgroundColor: '#e6f2ff' },
  tabRow: { flexDirection: 'row', marginTop: 12 },
  tabText: { color: '#444' },
  tabTextActive: { color: '#2196F3', fontWeight: '700' },
  title: { color: '#222', fontSize: 28, fontWeight: '700' },
});

export default AuthScreen;
