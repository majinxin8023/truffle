import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import PropTypes from 'prop-types'
import './TransferForm.css'

const TransferForm = ({ network, onAddTransaction, onUpdateTransaction }) => {
  const [toAddress, setToAddress] = useState('')
  const [amount, setAmount] = useState('')
  const [message, setMessage] = useState('')
  const [isTransferring, setIsTransferring] = useState(false)
  const [balance, setBalance] = useState('0')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isContractAddress, setIsContractAddress] = useState(false)
  const [addressType, setAddressType] = useState('')

  // 获取账户余额
  useEffect(() => {
    const getBalance = async () => {
      if (typeof window.ethereum !== 'undefined') {
        try {
          const provider = new ethers.BrowserProvider(window.ethereum)
          const accounts = await window.ethereum.request({ method: 'eth_accounts' })
          if (accounts.length > 0) {
            const balance = await provider.getBalance(accounts[0])
            setBalance(ethers.formatEther(balance))
          }
        } catch (error) {
          console.error('获取余额失败:', error)
        }
      }
    }

    getBalance()
  }, [network])

  // 检测地址类型
  const detectAddressType = async (address) => {
    if (!ethers.isAddress(address)) {
      setAddressType('')
      setIsContractAddress(false)
      return
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum)
      const code = await provider.getCode(address)
      
      if (code === '0x') {
        setAddressType('普通账户')
        setIsContractAddress(false)
      } else {
        setAddressType('智能合约')
        setIsContractAddress(true)
      }
    } catch (error) {
      console.error('检测地址类型失败:', error)
      setAddressType('未知')
      setIsContractAddress(false)
    }
  }

  // 处理地址输入变化
  const handleAddressChange = async (e) => {
    const address = e.target.value
    setToAddress(address)
    setError('')
    setSuccess('')
    
    if (address && ethers.isAddress(address)) {
      await detectAddressType(address)
    } else {
      setAddressType('')
      setIsContractAddress(false)
    }
  }

  // 处理转账
  const handleTransfer = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    // 基本验证
    if (!ethers.isAddress(toAddress)) {
      setError('请输入有效的以太坊地址')
      return
    }

    if (!amount || parseFloat(amount) <= 0) {
      setError('请输入有效的转账金额')
      return
    }

    // 检查余额
    const balanceNum = parseFloat(balance)
    const amountNum = parseFloat(amount)
    if (balanceNum < amountNum) {
      setError(`余额不足，当前余额: ${balance} ETH，需要: ${amount} ETH`)
      return
    }

    try {
      setIsTransferring(true)
      
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      
      // 构建交易对象 - 根据地址类型决定是否包含数据
      const tx = {
        to: toAddress,
        value: ethers.parseEther(amount)
      }

      // 如果有附言，总是添加数据字段（无论是否为合约地址）
      if (message.trim()) {
        tx.data = ethers.toUtf8Bytes(message)
        console.log('添加附言数据:', message, '->', tx.data)
      }

      console.log('发送交易:', {
        to: tx.to,
        value: ethers.formatEther(tx.value),
        data: tx.data || '0x',
        addressType: addressType,
        isContract: isContractAddress,
        hasMessage: message.trim().length > 0
      })

      // 发送交易
      const transaction = await signer.sendTransaction(tx)
      setSuccess(`交易已发送！交易哈希: ${transaction.hash}`)
      console.log('交易哈希:', transaction.hash)
      
      // 添加待确认的交易记录
      const pendingRecord = {
        id: Date.now(),
        hash: transaction.hash,
        to: toAddress,
        amount: amount,
        message: message,
        network: network,
        status: 'pending',
        timestamp: Date.now(),
        from: await signer.getAddress(),
        type: isContractAddress ? '合约转账' : '普通转账'
      }
      console.log('准备添加待确认交易记录:', pendingRecord)
      onAddTransaction(pendingRecord)
      
      // 等待交易确认
      try {
        const receipt = await transaction.wait()
        console.log('交易确认成功，区块号:', receipt.blockNumber)
        
        // 更新交易记录状态
        console.log('准备更新交易状态为已确认')
        onUpdateTransaction(transaction.hash, 'confirmed', receipt.blockNumber)
        
        setSuccess(`交易已确认！区块号: ${receipt.blockNumber}, 交易哈希: ${transaction.hash}`)
        
        // 清空表单
        setToAddress('')
        setAmount('')
        setMessage('')
        setAddressType('')
        setIsContractAddress(false)
        
        // 刷新余额
        const newBalance = await provider.getBalance(await signer.getAddress())
        setBalance(ethers.formatEther(newBalance))
        
      } catch (receiptError) {
        console.error('等待交易确认失败:', receiptError)
        setError('交易发送成功，但确认失败，请检查区块浏览器')
        
        // 更新交易记录状态为失败
        console.log('准备更新交易状态为失败')
        onUpdateTransaction(transaction.hash, 'failed', null, receiptError.message)
      }
      
    } catch (error) {
      console.error('转账失败:', error)
      
      // 根据错误类型提供更友好的提示
      let errorMessage = '转账失败'
      
      if (error.code === 'INSUFFICIENT_FUNDS') {
        errorMessage = '余额不足，请检查账户余额'
      } else if (error.code === 'UNPREDICTABLE_GAS_LIMIT') {
        errorMessage = 'Gas 估算失败，请检查接收地址和金额'
      } else if (error.code === 'USER_REJECTED') {
        errorMessage = '用户取消了交易'
      } else if (error.code === -32602) {
        errorMessage = '交易参数无效，请检查地址和金额格式'
        console.error('详细错误信息:', error)
      } else if (error.message.includes('insufficient funds')) {
        errorMessage = '余额不足，请检查账户余额和 gas 费用'
      } else if (error.message.includes('network')) {
        errorMessage = '网络连接问题，请检查网络设置'
      } else if (error.message.includes('nonce')) {
        errorMessage = '交易 nonce 错误，请刷新页面重试'
      } else if (error.message.includes('External transactions to internal accounts cannot include data')) {
        errorMessage = '交易数据格式错误，请检查附言内容或重试'
      } else {
        errorMessage = error.message || '未知错误'
      }
      
      setError(errorMessage)
    } finally {
      setIsTransferring(false)
    }
  }

  return (
    <div className="transfer-form">
      <form onSubmit={handleTransfer}>
        <div className="form-group">
          <label>接收地址:</label>
          <input
            type="text"
            value={toAddress}
            onChange={handleAddressChange}
            placeholder="0x..."
            required
          />
          {addressType && (
            <span className={`address-type ${isContractAddress ? 'contract' : 'account'}`}>
              {isContractAddress ? '🔗 智能合约地址' : '👤 普通账户地址'}
            </span>
          )}
        </div>

        <div className="form-group">
          <label>转账金额 (ETH):</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value)
              setError('')
              setSuccess('')
            }}
            placeholder="0.01"
            step="0.001"
            min="0.001"
            required
          />
        </div>

        <div className="form-group">
          <label>附言 (可选):</label>
          <textarea
            value={message}
            onChange={(e) => {
              setMessage(e.target.value)
              setError('')
              setSuccess('')
            }}
            placeholder="输入转账附言..."
            rows="2"
            maxLength="100"
          />
          {isContractAddress && (
            <div className="contract-note">
              💡 向智能合约地址发送附言时，请确保合约能正确处理数据
            </div>
          )}
        </div>

        {/* 错误和成功消息 */}
        {error && (
          <div className="message error-message">
            <strong>错误:</strong> {error}
          </div>
        )}
        
        {success && (
          <div className="message success-message">
            <strong>成功:</strong> {success}
          </div>
        )}

        <button
          type="submit"
          className="transfer-btn"
          disabled={isTransferring || !toAddress || !amount}
        >
          {isTransferring ? '转账中...' : '发送转账'}
        </button>
      </form>
    </div>
  )
}

TransferForm.propTypes = {
  network: PropTypes.string.isRequired,
  onAddTransaction: PropTypes.func.isRequired,
  onUpdateTransaction: PropTypes.func.isRequired
}

export default TransferForm
