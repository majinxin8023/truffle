#!/bin/bash

echo "🚀 启动以太坊钱包 H5 应用..."
echo "📱 支持 MetaMask 连接、转账和网络切换"

# 检查是否已安装依赖
if [ ! -d "node_modules" ]; then
    echo "📦 安装依赖..."
    npm install
fi

echo "🔥 启动开发服务器..."
echo "💡 请确保已安装 MetaMask 浏览器扩展"
echo "🌐 应用将在 http://localhost:3001 启动"
npm run dev
