import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const PlaceholderScreen: React.FC = ({ route }: any) => {
  const screenName = route?.name || 'Screen';
  
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{screenName}</Text>
      <Text style={styles.subText}>Màn hình đang được phát triển...</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    flex: 1,
    justifyContent: 'center',
  },
  subText: {
    color: '#666',
    fontSize: 16,
  },
  text: {
    color: '#333',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
});

export default PlaceholderScreen;