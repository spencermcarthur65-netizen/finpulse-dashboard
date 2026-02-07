
import React, { useState, useEffect } from 'react';
import { ViewType, Account, Transaction, LedgerImport, AccountType } from './types';
import { INITIAL_ACCOUNTS, INITIAL_TRANSACTIONS } from './constants';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Ledger from './components/Ledger';
import AccountManager from './components/AccountManager';
import CsvUploader from './components/CsvUploader';
import ReportGenerator from './components/ReportGenerator';
import AiInsights from './components/AiInsights';
import Settings from './components/Settings';
import Login from './components/Login';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('mcarthur_auth') === 'true';
  });
  
  const [currentView, setView] = useState<ViewType>('dashboard');
  const [accounts, setAccounts] = useState<Account[]>(() => {
    const saved = localStorage.getItem('mcarthur_accounts');
    return saved ? JSON.parse(saved) : INITIAL_ACCOUNTS;
  });
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('mcarthur_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  useEffect(() => {
    localStorage.setItem('mcarthur_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem('mcarthur_transactions', JSON.stringify(transactions));
  }, [transactions]);

  const handleLogin = (success: boolean) => {
    if (success) {
      setIsAuthenticated(true);
      sessionStorage.setItem('mcarthur_auth', 'true');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('mcarthur_auth');
  };

  const purgeVault = () => {
    if (confirm("CRITICAL: This will permanently delete all financial data from this browser's local storage. Proceed?")) {
      localStorage.removeItem('mcarthur_accounts');
      localStorage.removeItem('mcarthur_transactions');
      setAccounts([]);
      setTransactions([]);
      handleLogout();
    }
  };

  const handleAddAccount = (accData: { name: string, type: AccountType, balance: number }) => {
    const newAcc: Account = {
      id: `acc-${Date.now()}`,
      name: accData.name,
      type: accData.type,
      initialBalance: accData.balance,
      balance: accData.balance,
      lastUpdated: new Date().toISOString(),
      ledgerHistory: []
    };
    setAccounts(prev => [...prev, newAcc]);
  };

  const handleUpdateAccount = (updatedAcc: Account) => {
    setAccounts(prev => prev.map(a => a.id === updatedAcc.id ? { ...updatedAcc, lastUpdated: new Date().toISOString() } : a));
    setTransactions(prev => prev.map(t => t.accountId === updatedAcc.id ? { ...t, accountName: updatedAcc.name } : t));
  };

  const handleDeleteAccount = (id: string) => {
    // Synchronously update both sets of state to prevent race conditions or partial deletions
    setAccounts(prev => {
      const filtered = prev.filter(a => a.id !== id);
      return filtered;
    });
    setTransactions(prev => {
      const filtered = prev.filter(t => t.accountId !== id);
      return filtered;
    });
  };

  const handleCsvDataLoaded = ({ 
    transactions: newTransactions, 
    accountId, 
    isNewAccount, 
    accountName, 
    accountType, 
    fileName,
    initialBalance,
    fileData,
    mimeType,
    statementDate,
    endingBalance
  }: any) => {
    const importMeta: LedgerImport = { 
      fileName, 
      importDate: new Date().toISOString(), 
      transactionCount: newTransactions.length,
      fileData,
      mimeType,
      statementDate,
      endingBalance
    };

    setAccounts(prevAccounts => {
      let updatedAccounts = [...prevAccounts];
      
      if (isNewAccount) {
        const finalInitialBal = initialBalance || 0;
        const currentBal = endingBalance !== undefined ? endingBalance : finalInitialBal + newTransactions.reduce((acc: number, t: any) => acc + t.amount, 0);
        
        const newAcc: Account = {
          id: accountId,
          name: accountName || 'New Entity',
          type: accountType || 'Checking',
          initialBalance: finalInitialBal,
          balance: currentBal,
          lastUpdated: new Date().toISOString(),
          ledgerHistory: [importMeta]
        };
        updatedAccounts.push(newAcc);
      } else {
        updatedAccounts = updatedAccounts.map(a => {
          if (a.id === accountId) {
            const updatedHistory = [...a.ledgerHistory, importMeta];
            let newBalance = a.balance;
            if (a.type === 'Investment' && endingBalance !== undefined) {
              const latestSnapshot = updatedHistory
                .filter(h => h.statementDate)
                .sort((x, y) => new Date(y.statementDate!).getTime() - new Date(x.statementDate!).getTime())[0];
              if (latestSnapshot) newBalance = latestSnapshot.endingBalance || newBalance;
            } else {
              newBalance += newTransactions.reduce((sum: number, t: any) => sum + t.amount, 0);
            }

            return { 
              ...a, 
              balance: newBalance, 
              ledgerHistory: updatedHistory, 
              lastUpdated: new Date().toISOString() 
            };
          }
          return a;
        });
      }

      const targetAccount = updatedAccounts.find(a => a.id === accountId);
      const assignedTransactions = newTransactions.map((t: any) => ({
        ...t,
        accountId: accountId,
        accountName: targetAccount?.name || 'Imported Account'
      }));
      
      setTransactions(prev => {
        const existingHashes = new Set(prev.map(t => `${t.date}-${t.amount}-${t.description}-${t.accountId}`));
        const freshTransactions = assignedTransactions.filter((t: any) => !existingHashes.has(`${t.date}-${t.amount}-${t.description}-${t.accountId}`));
        return [...freshTransactions, ...prev];
      });

      return updatedAccounts;
    });
    
    setView('dashboard');
  };

  const updateTransaction = (updated: Transaction) => {
    setTransactions(prev => {
      const next = prev.map(t => t.id === updated.id ? updated : t);
      const accountId = updated.accountId;
      const totalTransAmount = next.filter(t => t.accountId === accountId).reduce((sum, t) => sum + t.amount, 0);
      setAccounts(prevAccs => prevAccs.map(a => a.id === accountId ? { ...a, balance: a.initialBalance + totalTransAmount } : a));
      return next;
    });
  };

  const deleteTransaction = (id: string) => {
    if (confirm('Delete this record?')) {
      setTransactions(prev => {
        const tToDelete = prev.find(t => t.id === id);
        const next = prev.filter(t => t.id !== id);
        if (tToDelete) {
          const accountId = tToDelete.accountId;
          const totalTransAmount = next.filter(t => t.accountId === accountId).reduce((sum, t) => sum + t.amount, 0);
          setAccounts(prevAccs => prevAccs.map(a => a.id === accountId ? { ...a, balance: a.initialBalance + totalTransAmount } : a));
        }
        return next;
      });
    }
  };

  if (!isAuthenticated) return <Login onLogin={handleLogin} />;

  return (
    <div className="flex min-h-screen">
      <Sidebar currentView={currentView} setView={setView} onPurge={purgeVault} />
      <main className="flex-1 p-12 overflow-y-auto">
        <header className="mb-12 flex justify-between items-end flex-wrap gap-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.4em]">Local Fiduciary Vault Active</p>
            </div>
            <h1 className="text-5xl font-black text-slate-900 tracking-tighter capitalize leading-none">
              {currentView === 'dashboard' ? 'Wealth Dashboard' : 
               currentView === 'ledger' ? 'General Ledger' : 
               currentView === 'accounts' ? 'Entity Management' : 
               currentView === 'reports' ? 'Fiduciary Reports' :
               currentView === 'insights' ? 'AI Insights' : 'Settings'}
            </h1>
          </div>
          <div className="flex items-center gap-8">
            <CsvUploader accounts={accounts} onDataLoaded={handleCsvDataLoaded} />
            <div className="h-12 w-[1px] bg-slate-200 hidden md:block"></div>
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-black text-slate-900 leading-none">Trustee Access</p>
                <button onClick={handleLogout} className="text-[10px] text-rose-400 hover:text-rose-600 font-black uppercase tracking-widest mt-1.5 transition-colors">Sign Out</button>
              </div>
              <div className="w-14 h-14 rounded-[20px] bg-slate-100 flex items-center justify-center text-slate-900 text-lg font-black border border-slate-200 shadow-sm">MT</div>
            </div>
          </div>
        </header>
        
        <div className="max-w-7xl mx-auto">
          {currentView === 'dashboard' && <Dashboard accounts={accounts} transactions={transactions} />}
          {currentView === 'ledger' && <Ledger transactions={transactions} accounts={accounts} onUpdateTransaction={updateTransaction} onDeleteTransaction={deleteTransaction} />}
          {currentView === 'accounts' && <AccountManager accounts={accounts} transactions={transactions} onAddAccount={handleAddAccount} onUpdateAccount={handleUpdateAccount} onDeleteAccount={handleDeleteAccount} />}
          {currentView === 'reports' && <ReportGenerator accounts={accounts} transactions={transactions} />}
          {currentView === 'insights' && <AiInsights accounts={accounts} transactions={transactions} />}
          {currentView === 'settings' && <Settings />}
        </div>
      </main>
    </div>
  );
};

export default App;
