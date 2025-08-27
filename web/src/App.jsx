import { useState, useEffect } from 'react'
import './App.css'
import WalletManager from './components/WalletManager'
import TransferForm from './components/TransferForm'
import WelcomePage from './components/WelcomePage'
import TransactionHistory from './components/TransactionHistory'

function App() {
  const [account, setAccount] = useState('')
  const [balance, setBalance] = useState('0')
  const [network, setNetwork] = useState('')
  const [isConnected, setIsConnected] = useState(false)
  const [transactionHistory, setTransactionHistory] = useState([])

  // 从 localStorage 加载交易历史
  const loadTransactionHistory = () => {
    const savedHistory = localStorage.getItem('transactionHistory')
    if (savedHistory) {
      try {
        setTransactionHistory(JSON.parse(savedHistory))
      } catch (error) {
        console.error('加载交易历史失败:', error)
      }
    }
  }

  // 保存交易历史到 localStorage
  const saveTransactionHistory = (history) => {
    try {
      localStorage.setItem('transactionHistory', JSON.stringify(history))
      console.log('交易历史已保存到 localStorage:', history.length, '条记录')
    } catch (error) {
      console.error('保存交易历史失败:', error)
    }
  }

  // 添加交易记录
  const addTransactionRecord = (record) => {
    console.log('准备添加交易记录:', record)
    console.log('当前交易历史数量:', transactionHistory.length)
    const newHistory = [record, ...transactionHistory]
    console.log('新的交易历史:', newHistory)
    setTransactionHistory(newHistory)
    saveTransactionHistory(newHistory)
  }

  // 清空交易历史
  const handleClearHistory = () => {
    if (window.confirm('确定要清空所有交易记录吗？此操作不可恢复。')) {
      setTransactionHistory([])
      localStorage.removeItem('transactionHistory')
    }
  }

  // 复制交易哈希
  const handleCopyHash = (hash) => {
    navigator.clipboard.writeText(hash).then(() => {
      alert('交易哈希已复制到剪贴板')
    }).catch(() => {
      alert('复制失败，请手动复制')
    })
  }

  // 更新交易记录状态
  const updateTransactionStatus = (hash, status, blockNumber = null, error = null) => {
    setTransactionHistory(prevHistory => {
      const updatedHistory = prevHistory.map(record => 
        record.hash === hash 
          ? { ...record, status, blockNumber, error }
          : record
      )
      console.log('更新交易记录状态:', updatedHistory)
      saveTransactionHistory(updatedHistory)
      return updatedHistory
    })
  }

  // 组件挂载时加载交易历史
  useEffect(() => {
    loadTransactionHistory()
  }, [])

  return (
    <div className="app">
      <main className="app-main">
         <WalletManager 
          account={account}
          balance={balance}
          network={network}
          isConnected={isConnected}
          onAccountChange={setAccount}
          onBalanceChange={setBalance}
          onNetworkChange={setNetwork}
          onConnectionChange={setIsConnected}
        />
        {!isConnected ? (
          <WelcomePage />
        ) : (
          <div className="dashboard">
            <TransferForm 
              network={network}
              onAddTransaction={addTransactionRecord}
              onUpdateTransaction={updateTransactionStatus}
            />

            {/* 交易历史记录组件 */}
            <TransactionHistory 
              transactionHistory={transactionHistory}
              onClearHistory={handleClearHistory}
              onCopyHash={handleCopyHash}
            />
          </div>
        )}
      </main>
    </div>
  )
}

export default App
