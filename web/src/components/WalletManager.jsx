import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import PropTypes from 'prop-types'
import NetworkSelector from './NetworkSelector'
import './WalletManager.css'

const WalletManager = ({ 
  account = '', 
  balance = '0', 
  network = '', 
  isConnected, 
  onAccountChange, 
  onBalanceChange, 
  onNetworkChange, 
  onConnectionChange 
}) => {
  const [isConnecting, setIsConnecting] = useState(false)
  const [showNetworkModal, setShowNetworkModal] = useState(false)

  // 检查钱包连接状态
  useEffect(() => {
    if (typeof window.ethereum !== 'undefined') {
      window.ethereum.request({ method: 'eth_accounts' })
        .then(accounts => {
          if (accounts.length > 0) connectWallet()
        })
        .catch(console.error)
    }
  }, [])

  // 连接钱包
  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') return
    
    try {
      setIsConnecting(true)
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
      
      if (accounts.length > 0) {
        const account = accounts[0]
        onAccountChange(account)
        onConnectionChange(true)
        
        // 获取余额和网络信息
        const provider = new ethers.BrowserProvider(window.ethereum)
        const [balance, network] = await Promise.all([
          provider.getBalance(account),
          provider.getNetwork()
        ])
        
        onBalanceChange(ethers.formatEther(balance))
        onNetworkChange(getNetworkName(network.chainId))
        
        // 监听变化
        window.ethereum.on('accountsChanged', handleAccountsChanged)
        window.ethereum.on('chainChanged', () => window.location.reload())
      }
    } catch (error) {
      console.error('连接失败:', error)
    } finally {
      setIsConnecting(false)
    }
  }

  // 断开连接
  const disconnectWallet = () => {
    onAccountChange('')
    onBalanceChange('0')
    onNetworkChange('')
    onConnectionChange(false)
  }

  // 处理账户变化
  const handleAccountsChanged = (accounts) => {
    if (accounts.length === 0) disconnectWallet()
    else onAccountChange(accounts[0])
  }

  // 获取网络名称
  const getNetworkName = (chainId) => {
    const networks = {
      1n: '以太坊主网',
      11155111n: 'Sepolia 测试网',
      5n: 'Goerli 测试网',
      1337n: '本地网络'
    }
    return networks[chainId] || `网络 ${chainId}`
  }

  return (
    <div className="wallet-manager">
      {!isConnected ? (
        <button 
          className="connect-btn"
          onClick={connectWallet}
          disabled={isConnecting}
        >
          {isConnecting ? '连接中...' : '🔗 连接钱包'}
        </button>
      ) : (
        <div className="wallet-info">
          <div className="wallet-summary" onClick={() => setShowNetworkModal(true)}>
            <div className="account-info">
              <div className="avatar">{account.slice(2, 4).toUpperCase()}</div>
              <div className="details">
                <div className="address">{account.slice(0, 6)}...{account.slice(-4)}</div>
                <div className="balance">{balance} ETH</div>
              </div>
            </div>
            <div className="network">{network} ▼</div>
          </div>
          
          <button className="disconnect-btn" onClick={disconnectWallet}>
            断开
          </button>
        </div>
      )}

      <NetworkSelector 
        currentNetwork={network}
        onNetworkChange={(newNetwork) => {
          onNetworkChange(newNetwork)
          setShowNetworkModal(false)
        }}
        visible={showNetworkModal}
        onClose={() => setShowNetworkModal(false)}
      />
    </div>
  )
}

WalletManager.propTypes = {
  account: PropTypes.string,
  balance: PropTypes.string,
  network: PropTypes.string,
  isConnected: PropTypes.bool.isRequired,
  onAccountChange: PropTypes.func.isRequired,
  onBalanceChange: PropTypes.func.isRequired,
  onNetworkChange: PropTypes.func.isRequired,
  onConnectionChange: PropTypes.func.isRequired
}

export default WalletManager
