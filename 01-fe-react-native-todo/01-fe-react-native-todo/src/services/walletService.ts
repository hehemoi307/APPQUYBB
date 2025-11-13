import AsyncStorage from '@react-native-async-storage/async-storage';
import { Wallet, WalletTransaction } from '../types';
import { generateId } from './storageService';

const WALLET_KEY = '@TravelApp_Wallet';
const WALLET_TRANSACTIONS_KEY = '@TravelApp_WalletTransactions';

// Wallet Management
export const loadWallet = async (): Promise<Wallet> => {
  try {
    const walletJson = await AsyncStorage.getItem(WALLET_KEY);
    if (walletJson) {
      const wallet = JSON.parse(walletJson);
      return {
        ...wallet,
        createdAt: new Date(wallet.createdAt),
        updatedAt: new Date(wallet.updatedAt),
      };
    } else {
      // Create default wallet if not exists
      const defaultWallet: Wallet = {
        id: generateId(),
        balance: 0,
        currency: 'VND',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      await saveWallet(defaultWallet);
      return defaultWallet;
    }
  } catch (error) {
    console.error('Error loading wallet:', error);
    // Return default wallet on error
    return {
      id: generateId(),
      balance: 0,
      currency: 'VND',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }
};

export const saveWallet = async (wallet: Wallet): Promise<void> => {
  try {
    const updatedWallet = {
      ...wallet,
      updatedAt: new Date(),
    };
    await AsyncStorage.setItem(WALLET_KEY, JSON.stringify(updatedWallet));
  } catch (error) {
    console.error('Error saving wallet:', error);
    throw error;
  }
};

// Wallet Transaction Management
export const loadWalletTransactions = async (): Promise<WalletTransaction[]> => {
  try {
    const transactionsJson = await AsyncStorage.getItem(WALLET_TRANSACTIONS_KEY);
    if (transactionsJson) {
      let transactions = JSON.parse(transactionsJson);
      // Convert date strings back to Date objects
      transactions = transactions.map((transaction: any) => ({
        ...transaction,
        date: new Date(transaction.date),
        createdAt: new Date(transaction.createdAt),
      }));
      // Sort by date descending
      return transactions.sort((a: WalletTransaction, b: WalletTransaction) => 
        b.date.getTime() - a.date.getTime()
      );
    }
    return [];
  } catch (error) {
    console.error('Error loading wallet transactions:', error);
    return [];
  }
};

export const saveWalletTransaction = async (transaction: WalletTransaction): Promise<void> => {
  try {
    const transactions = await loadWalletTransactions();
    const existingIndex = transactions.findIndex(t => t.id === transaction.id);
    
    if (existingIndex >= 0) {
      transactions[existingIndex] = transaction;
    } else {
      transactions.push(transaction);
    }
    
    await AsyncStorage.setItem(WALLET_TRANSACTIONS_KEY, JSON.stringify(transactions));
  } catch (error) {
    console.error('Error saving wallet transaction:', error);
    throw error;
  }
};

// Wallet Operations
export const depositToWallet = async (
  amount: number,
  bankInfo: any,
  description: string = 'Nạp tiền từ ngân hàng'
): Promise<WalletTransaction> => {
  try {
    const wallet = await loadWallet();
    
    // Create transaction
    const transaction: WalletTransaction = {
      id: generateId(),
      walletId: wallet.id,
      type: 'deposit',
      amount,
      description,
      bankInfo,
      status: 'pending',
      date: new Date(),
      createdAt: new Date(),
    };

    // Save transaction first (as pending)
    await saveWalletTransaction(transaction);

    // Simulate bank transfer processing (in real app, this would be async)
    setTimeout(async () => {
      try {
        // Update transaction status to completed
        const completedTransaction = {
          ...transaction,
          status: 'completed' as const,
        };
        await saveWalletTransaction(completedTransaction);

        // Update wallet balance
        const updatedWallet = {
          ...wallet,
          balance: wallet.balance + amount,
          updatedAt: new Date(),
        };
        await saveWallet(updatedWallet);
      } catch (error) {
        // Update transaction status to failed
        const failedTransaction = {
          ...transaction,
          status: 'failed' as const,
        };
        await saveWalletTransaction(failedTransaction);
      }
    }, 2000); // Simulate 2 second processing time

    return transaction;
  } catch (error) {
    console.error('Error depositing to wallet:', error);
    throw error;
  }
};

export const withdrawFromWallet = async (
  amount: number,
  description: string = 'Rút tiền'
): Promise<WalletTransaction> => {
  try {
    const wallet = await loadWallet();
    
    if (wallet.balance < amount) {
      throw new Error('Số dư không đủ');
    }

    // Create transaction
    const transaction: WalletTransaction = {
      id: generateId(),
      walletId: wallet.id,
      type: 'withdraw',
      amount,
      description,
      status: 'completed',
      date: new Date(),
      createdAt: new Date(),
    };

    // Update wallet balance
    const updatedWallet = {
      ...wallet,
      balance: wallet.balance - amount,
      updatedAt: new Date(),
    };

    // Save both
    await Promise.all([
      saveWallet(updatedWallet),
      saveWalletTransaction(transaction)
    ]);

    return transaction;
  } catch (error) {
    console.error('Error withdrawing from wallet:', error);
    throw error;
  }
};

export const payExpenseFromWallet = async (
  expenseId: string,
  amount: number,
  description: string
): Promise<WalletTransaction> => {
  try {
    const wallet = await loadWallet();
    
    if (wallet.balance < amount) {
      throw new Error('Số dư ví không đủ để thanh toán');
    }

    // Create transaction
    const transaction: WalletTransaction = {
      id: generateId(),
      walletId: wallet.id,
      type: 'expense',
      amount,
      description,
      relatedId: expenseId,
      status: 'completed',
      date: new Date(),
      createdAt: new Date(),
    };

    // Update wallet balance
    const updatedWallet = {
      ...wallet,
      balance: wallet.balance - amount,
      updatedAt: new Date(),
    };

    // Save both
    await Promise.all([
      saveWallet(updatedWallet),
      saveWalletTransaction(transaction)
    ]);

    return transaction;
  } catch (error) {
    console.error('Error paying expense from wallet:', error);
    throw error;
  }
};

export const refundToWallet = async (
  expenseId: string,
  amount: number,
  description: string = 'Hoàn tiền chi tiêu'
): Promise<WalletTransaction> => {
  try {
    const wallet = await loadWallet();
    
    // Create transaction
    const transaction: WalletTransaction = {
      id: generateId(),
      walletId: wallet.id,
      type: 'refund',
      amount,
      description,
      relatedId: expenseId,
      status: 'completed',
      date: new Date(),
      createdAt: new Date(),
    };

    // Update wallet balance
    const updatedWallet = {
      ...wallet,
      balance: wallet.balance + amount,
      updatedAt: new Date(),
    };

    // Save both
    await Promise.all([
      saveWallet(updatedWallet),
      saveWalletTransaction(transaction)
    ]);

    return transaction;
  } catch (error) {
    console.error('Error refunding to wallet:', error);
    throw error;
  }
};