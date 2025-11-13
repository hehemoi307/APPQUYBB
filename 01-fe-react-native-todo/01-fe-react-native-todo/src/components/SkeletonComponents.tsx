import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';

const { width } = Dimensions.get('window');

export const TripCardSkeleton = () => (
  <SkeletonPlaceholder backgroundColor="#E1E9EE" highlightColor="#F2F8FC">
    <View style={styles.tripCardSkeleton}>
      <View style={styles.headerSkeleton}>
        <View style={styles.titleSkeleton} />
        <View style={styles.actionsSkeleton} />
      </View>
      <View style={styles.imagesSkeleton} />
      <View style={styles.infoSkeleton}>
        <View style={styles.infoRowSkeleton} />
        <View style={styles.infoRowSkeleton} />
        <View style={styles.infoRowSkeleton} />
        <View style={styles.badgeSkeleton} />
      </View>
    </View>
  </SkeletonPlaceholder>
);

export const TripDetailSkeleton = () => (
  <SkeletonPlaceholder backgroundColor="#E1E9EE" highlightColor="#F2F8FC">
    <View style={styles.detailSkeleton}>
      <View style={styles.detailTitleSkeleton} />
      <View style={styles.tabsSkeleton} />
      <View style={styles.contentSkeleton}>
        <View style={styles.sectionTitleSkeleton} />
        <View style={styles.detailRowSkeleton} />
        <View style={styles.detailRowSkeleton} />
        <View style={styles.detailRowSkeleton} />
      </View>
    </View>
  </SkeletonPlaceholder>
);

export const LoadingOverlay = ({ visible }: { visible: boolean }) => {
  if (!visible) return null;
  
  return (
    <View style={styles.overlay}>
      <View style={styles.loadingContainer}>
        <SkeletonPlaceholder backgroundColor="#E1E9EE" highlightColor="#F2F8FC">
          <View style={styles.loadingBox} />
        </SkeletonPlaceholder>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  actionsSkeleton: {
    borderRadius: 4,
    flexDirection: 'row',
    height: 20,
    width: 60,
  },
  badgeSkeleton: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    height: 24,
    width: 100,
  },
  contentSkeleton: {
    gap: 16,
  },
  detailRowSkeleton: {
    borderRadius: 4,
    height: 16,
    width: width * 0.8,
  },
  detailSkeleton: {
    padding: 20,
  },
  detailTitleSkeleton: {
    borderRadius: 6,
    height: 28,
    marginBottom: 20,
    width: width * 0.6,
  },
  headerSkeleton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  imagesSkeleton: {
    borderRadius: 8,
    height: 120,
    marginBottom: 12,
    width: '100%',
  },
  infoRowSkeleton: {
    borderRadius: 4,
    height: 16,
    width: width * 0.7,
  },
  infoSkeleton: {
    gap: 8,
  },
  loadingBox: {
    borderRadius: 12,
    height: 120,
    width: 120,
  },
  loadingContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    elevation: 8,
    padding: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  overlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1000,
  },
  sectionTitleSkeleton: {
    borderRadius: 4,
    height: 20,
    width: width * 0.4,
  },
  tabsSkeleton: {
    borderRadius: 8,
    flexDirection: 'row',
    height: 40,
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  titleSkeleton: {
    borderRadius: 4,
    height: 20,
    width: width * 0.5,
  },
  tripCardSkeleton: {
    backgroundColor: 'white',
    borderRadius: 12,
    elevation: 2,
    marginBottom: 16,
    marginHorizontal: 16,
    padding: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
});

export default { TripCardSkeleton, TripDetailSkeleton, LoadingOverlay };