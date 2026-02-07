
export type AccountType = 'Checking' | 'Savings' | 'Investment' | 'Credit';

export interface LedgerImport {
  fileName: string;
  importDate: string;
  transactionCount: number;
  fileData?: string; // Base64 content
  mimeType?: string;
  statementDate?: string; // YYYY-MM-DD extracted from statement
  endingBalance?: number; // The reported balance on that specific statement
}

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number; 
  initialBalance: number;
  lastUpdated: string;
  ledgerHistory: LedgerImport[];
}

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  category: string;
  description: string;
  accountId: string;
  accountName: string;
}

export type ViewType = 'dashboard' | 'ledger' | 'accounts' | 'reports' | 'insights' | 'settings';
