import { useState, useCallback } from 'react';
import { Alert } from 'react-native';

interface UseAsyncOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: Error) => void;
  showErrorAlert?: boolean;
  errorTitle?: string;
}

export const useAsync = (options: UseAsyncOptions = {}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [data, setData] = useState<any>(null);

  const {
    onSuccess,
    onError,
    showErrorAlert = true,
    errorTitle = 'Lỗi'
  } = options;

  const execute = useCallback(async (asyncFunction: () => Promise<any>) => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await asyncFunction();
      setData(result);
      
      if (onSuccess) {
        onSuccess(result);
      }
      
      return result;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      
      if (showErrorAlert) {
        Alert.alert(errorTitle, error.message);
      }
      
      if (onError) {
        onError(error);
      }
      
      throw error;
    } finally {
      setLoading(false);
    }
  }, [onSuccess, onError, showErrorAlert, errorTitle]);

  return {
    loading,
    error,
    data,
    execute,
  };
};

export const useToggle = (initialValue: boolean = false) => {
  const [value, setValue] = useState(initialValue);
  
  const toggle = useCallback(() => {
    setValue(prev => !prev);
  }, []);
  
  const setTrue = useCallback(() => {
    setValue(true);
  }, []);
  
  const setFalse = useCallback(() => {
    setValue(false);
  }, []);
  
  return {
    value,
    toggle,
    setTrue,
    setFalse,
  };
};