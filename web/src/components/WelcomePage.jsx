import './WelcomePage.css'

const WelcomePage = () => {
  return (
    <div className="welcome-section">
      <div className="welcome-card">
        <div className="welcome-icon">🚀</div>
        <h2>欢迎使用以太坊钱包</h2>
        <p>连接您的 MetaMask 钱包，开始探索区块链世界</p>
        
        <div className="connect-prompt">
          <div className="metamask-icon">🦊</div>
          <h3>连接 MetaMask</h3>
          <p>请点击右上角的连接钱包按钮</p>
          <div className="connect-steps">
            <div className="step">
              <span className="step-number">1</span>
              <span>确保已安装 MetaMask 扩展</span>
            </div>
            <div className="step">
              <span className="step-number">2</span>
              <span>点击连接钱包按钮</span>
            </div>
            <div className="step">
              <span className="step-number">3</span>
              <span>在 MetaMask 中确认连接</span>
            </div>
          </div>
        </div>
        
        <div className="features-grid">
          <div className="feature-item">
            <span className="feature-icon">🔐</span>
            <h3>安全连接</h3>
            <p>支持 MetaMask 安全连接</p>
          </div>
          <div className="feature-item">
            <span className="feature-icon">💸</span>
            <h3>便捷转账</h3>
            <p>快速发送 ETH 和附言</p>
          </div>
          <div className="feature-item">
            <span className="feature-icon">🌐</span>
            <h3>多网络</h3>
            <p>支持主网、测试网切换</p>
          </div>
          <div className="feature-item">
            <span className="feature-icon">📱</span>
            <h3>移动适配</h3>
            <p>完美支持移动端使用</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WelcomePage