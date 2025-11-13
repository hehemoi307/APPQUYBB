import { Animated, Easing } from 'react-native';

export class AnimationService {
  // Fade in animation
  static fadeIn(animatedValue: Animated.Value, duration: number = 300) {
    return Animated.timing(animatedValue, {
      toValue: 1,
      duration,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    });
  }

  // Fade out animation
  static fadeOut(animatedValue: Animated.Value, duration: number = 300) {
    return Animated.timing(animatedValue, {
      toValue: 0,
      duration,
      easing: Easing.in(Easing.ease),
      useNativeDriver: true,
    });
  }

  // Scale animation
  static scaleIn(animatedValue: Animated.Value, duration: number = 300) {
    return Animated.timing(animatedValue, {
      toValue: 1,
      duration,
      easing: Easing.back(1.1),
      useNativeDriver: true,
    });
  }

  static scaleOut(animatedValue: Animated.Value, duration: number = 200) {
    return Animated.timing(animatedValue, {
      toValue: 0.95,
      duration,
      easing: Easing.in(Easing.ease),
      useNativeDriver: true,
    });
  }

  // Slide animations
  static slideInFromRight(animatedValue: Animated.Value, duration: number = 400) {
    return Animated.timing(animatedValue, {
      toValue: 0,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
  }

  static slideOutToRight(animatedValue: Animated.Value, screenWidth: number, duration: number = 300) {
    return Animated.timing(animatedValue, {
      toValue: screenWidth,
      duration,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    });
  }

  // Bounce animation for button press
  static bouncePress(animatedValue: Animated.Value) {
    return Animated.sequence([
      Animated.timing(animatedValue, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]);
  }

  // Shake animation for errors
  static shake(animatedValue: Animated.Value) {
    return Animated.sequence([
      Animated.timing(animatedValue, { toValue: 10, duration: 100, useNativeDriver: true }),
      Animated.timing(animatedValue, { toValue: -10, duration: 100, useNativeDriver: true }),
      Animated.timing(animatedValue, { toValue: 10, duration: 100, useNativeDriver: true }),
      Animated.timing(animatedValue, { toValue: 0, duration: 100, useNativeDriver: true }),
    ]);
  }

  // Pulse animation for loading
  static pulse(animatedValue: Animated.Value) {
    return Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1.1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
  }

  // Stagger animation for lists
  static staggerAnimation(animations: Animated.CompositeAnimation[], delay: number = 100) {
    return Animated.stagger(delay, animations);
  }

  // Spring animation for interactive elements
  static spring(animatedValue: Animated.Value, toValue: number, tension: number = 100, friction: number = 8) {
    return Animated.spring(animatedValue, {
      toValue,
      tension,
      friction,
      useNativeDriver: true,
    });
  }
}

export default AnimationService;