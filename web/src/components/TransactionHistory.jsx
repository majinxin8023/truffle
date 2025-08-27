import PropTypes from 'prop-types'
import './TransactionHistory.css'

const TransactionHistory = ({ 
  transactionHistory, 
  onClearHistory, 
  onCopyHash 
}) => {
  // 调试日志
  console.log('TransactionHistory 接收到的数据:', transactionHistory)
  console.log('交易记录数量:', transactionHistory.length)

  // 获取状态样式
  const getStatusStyle = (status) => {
    switch (status) {
      case 'pending':
        return 'status-pending'
      case 'confirmed':
        return 'status-confirmed'
      case 'failed':
        return 'status-failed'
      default:
        return 'status-unknown'
    }
  }

  // 获取状态文本
  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return '⏳ 待确认'
      case 'confirmed':
        return '✅ 已确认'
      case 'failed':
        return '❌ 失败'
      default:
        return '❓ 未知'
    }
  }

  // 格式化时间
  const formatTime = (timestamp) => {
    const date = new Date(timestamp)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  // 获取网络名称
  const getNetworkName = (network) => {
    const networkMap = {
      '以太坊主网': 'Mainnet',
      'Sepolia 测试网': 'Sepolia',
      'Goerli 测试网': 'Goerli',
      '本地网络': 'Local'
    }
    return networkMap[network] || network
  }

  // 获取区块浏览器链接
  const getBlockExplorerUrl = (hash, network) => {
    const networkMap = {
      '以太坊主网': 'https://etherscan.io',
      'Sepolia 测试网': 'https://sepolia.etherscan.io',
      'Goerli 测试网': 'https://goerli.etherscan.io',
      '本地网络': null
    }
    
    const baseUrl = networkMap[network]
    if (!baseUrl) return null
    
    return `${baseUrl}/tx/${hash}`
  }

  // 打开区块浏览器
  const openBlockExplorer = (hash, network) => {
    const url = getBlockExplorerUrl(hash, network)
    if (url) {
      window.open(url, '_blank')
    } else {
      alert('本地网络不支持区块浏览器查看')
    }
  }

  return (
    <div className="transaction-history-card">
      <div className="card-header">
        <h3>📋 交易记录</h3>
        <div className="card-actions">
          <span className="history-count">共 {transactionHistory.length} 条记录</span>
          {transactionHistory.length > 0 && (
            <button onClick={onClearHistory} className="clear-history-btn">
              清空记录
            </button>
          )}
        </div>
      </div>
      
      {transactionHistory.length === 0 ? (
        <div className="empty-history">
          <div className="empty-icon">📝</div>
          <p>暂无交易记录</p>
          <p>完成第一笔转账后，记录将显示在这里</p>
        </div>
      ) : (
        <div className="history-list">
          {transactionHistory.map((record) => (
            <div key={record.id} className={`history-item ${getStatusStyle(record.status)}`}>
              <div className="history-main">
                <div className="history-info">
                  <div className="history-amount">
                    <span className="amount-value">{record.amount} ETH</span>
                    <span className="amount-label">转账金额</span>
                  </div>
                  <div className="history-details">
                    <div className="detail-row">
                      <span className="label">接收地址:</span>
                      <span className="value address-value">
                        {record.to.slice(0, 6)}...{record.to.slice(-4)}
                      </span>
                    </div>
                    {record.message && (
                      <div className="detail-row">
                        <span className="label">附言:</span>
                        <span className="value message-value">{record.message}</span>
                      </div>
                    )}
                    <div className="detail-row">
                      <span className="label">网络:</span>
                      <span className="value network-value">{getNetworkName(record.network)}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">类型:</span>
                      <span className="value type-value">{record.type}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">时间:</span>
                      <span className="value time-value">{formatTime(record.timestamp)}</span>
                    </div>
                  </div>
                </div>
                
                <div className="history-status">
                  <div className={`status-badge ${getStatusStyle(record.status)}`}>
                    {getStatusText(record.status)}
                  </div>
                  {record.blockNumber && (
                    <div className="block-info">
                      区块: 
                      <span 
                        className="block-link"
                        onClick={() => openBlockExplorer(record.hash, record.network)}
                        title="在区块浏览器中查看区块"
                      >
                        {record.blockNumber}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              {/* 0x6d616a696e78696e
              0x33ed74ebdC65392CC1382447D3a276C908091c70 */}
              <div className="history-footer">
                <div className="hash-section">
                  <span className="hash-label">交易哈希:</span>
                  <span className="hash-value" onClick={() => onCopyHash(record.hash)}>
                    {record.hash.slice(0, 10)}...{record.hash.slice(-8)}
                  </span>
                  <button 
                    onClick={() => onCopyHash(record.hash)} 
                    className="copy-hash-btn"
                    title="复制交易哈希"
                  >
                    📋
                  </button>
                  <button 
                    onClick={() => openBlockExplorer(record.hash, record.network)} 
                    className="explorer-btn"
                    title="在区块浏览器中查看"
                  >
                    🔍
                  </button>
                </div>
                
                {record.status === 'failed' && record.error && (
                  <div className="error-details">
                    <span className="error-label">错误信息:</span>
                    <span className="error-value">{record.error}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

TransactionHistory.propTypes = {
  transactionHistory: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      hash: PropTypes.string.isRequired,
      to: PropTypes.string.isRequired,
      amount: PropTypes.string.isRequired,
      message: PropTypes.string,
      network: PropTypes.string.isRequired,
      status: PropTypes.oneOf(['pending', 'confirmed', 'failed']).isRequired,
      timestamp: PropTypes.number.isRequired,
      from: PropTypes.string.isRequired,
      type: PropTypes.string.isRequired,
      blockNumber: PropTypes.number,
      error: PropTypes.string
    })
  ).isRequired,
  onClearHistory: PropTypes.func.isRequired,
  onCopyHash: PropTypes.func.isRequired
}

export default TransactionHistory
