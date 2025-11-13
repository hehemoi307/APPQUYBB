import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const AttractionDetailScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Chi tiết điểm tham quan</Text>
      <Text style={styles.subText}>Tính năng đang được phát triển...</Text>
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
    fontSize: 14,
    marginTop: 8,
  },
  text: {
    color: '#333',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default AttractionDetailScreen;