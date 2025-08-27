import { useState } from 'react'
import { Modal, Button, message } from 'antd'
import PropTypes from 'prop-types'
import { 
  GlobalOutlined, 
  CheckCircleOutlined, 
  SwapOutlined
} from '@ant-design/icons'
import './NetworkSelector.css'

const NetworkSelector = ({ currentNetwork, onNetworkChange, visible, onClose }) => {
  const [isSwitching, setIsSwitching] = useState(false)

  // 预定义网络配置
  const networks = [
    {
      name: '以太坊主网',
      chainId: '0x1',
      description: '真实的 ETH 交易',
      icon: '🌐',
      color: '#3b82f6'
    },
    {
      name: 'Sepolia 测试网',
      chainId: '0xaa36a7',
      description: '免费获取测试币',
      icon: '🧪',
      color: '#10b981'
    },
    {
      name: 'Goerli 测试网',
      chainId: '0x5',
      description: '免费获取测试币',
      icon: '🔬',
      color: '#f59e0b'
    },
    {
      name: '本地网络',
      chainId: '0x539',
      description: '本地开发网络',
      icon: '🏠',
      color: '#8b5cf6'
    }
  ]

  // 切换网络
  const switchNetwork = async (network) => {
    try {
      setIsSwitching(true)
      
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: network.chainId }]
      })

      onNetworkChange(network.name)
      message.success(`已切换到 ${network.name}`)
      onClose()
      
    } catch (switchError) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: network.chainId,
              chainName: network.name,
              nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
              rpcUrls: ['https://mainnet.infura.io/v3/your-project-id']
            }]
          })
          
          onNetworkChange(network.name)
          message.success(`已添加并切换到 ${network.name}`)
          onClose()
          
        } catch (addError) {
          message.error('添加网络失败: ' + addError.message)
        }
      } else {
        message.error('切换网络失败: ' + switchError.message)
      }
    } finally {
      setIsSwitching(false)
    }
  }

  const renderNetworkItem = (network) => {
    const isCurrentNetwork = currentNetwork === network.name
    
    return (
      <div 
        key={network.chainId}
        className={`network-item ${isCurrentNetwork ? 'current' : ''}`}
      >
        <div className="network-content">
          <div className="network-icon-wrapper" style={{ backgroundColor: network.color }}>
            <span className="network-icon">{network.icon}</span>
          </div>
          
          <div className="network-info1">
            <h4 className="network-name">{network.name}</h4>
            <p className="network-description">{network.description}</p>
          </div>
        </div>
        
        <div className="network-actions">
          {isCurrentNetwork ? (
            <div className="current-indicator">
              <CheckCircleOutlined />
              <span>当前网络</span>
            </div>
          ) : (
            <Button
              type="primary"
              icon={<SwapOutlined />}
              onClick={() => switchNetwork(network)}
              disabled={isSwitching}
              loading={isSwitching}
              size="middle"
              className="switch-btn"
            >
              切换
            </Button>
          )}
        </div>
      </div>
    )
  }

  return (
    <Modal
      title={
        <div className="modal-header">
          <div className="header-icon">
            <GlobalOutlined />
          </div>
          <div className="header-content">
            <h3>选择网络</h3>
            <p>选择您要连接的以太坊网络</p>
          </div>
        </div>
      }
      open={visible}
      onCancel={onClose}
      footer={null}
      width={600}
      className="network-modal"
      centered
    >
      <div className="modal-body">
        <div className="current-network-info">
          <div className="current-details">
            <span className="current-label">当前网络:</span>
            <span className="current-name">{currentNetwork}</span>
          </div>
        </div>
        
        <div className="networks-container">
          <h4 className="networks-title">可用网络</h4>
          <div className="networks-list">
            {networks.map(renderNetworkItem)}
          </div>
        </div>
        
        <div className="network-tips">
          <p>💡 提示：测试网络可以免费获取测试币，主网需要真实的 ETH</p>
        </div>
      </div>
    </Modal>
  )
}

NetworkSelector.propTypes = {
  currentNetwork: PropTypes.string.isRequired,
  onNetworkChange: PropTypes.func.isRequired,
  visible: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired
}

export default NetworkSelector
