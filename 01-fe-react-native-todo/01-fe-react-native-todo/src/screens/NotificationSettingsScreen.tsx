import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const NotificationSettingsScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Notification Settings (placeholder)</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 16 },
});

export default NotificationSettingsScreen;