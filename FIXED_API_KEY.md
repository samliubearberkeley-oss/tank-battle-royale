# API 密钥修复

## 🔧 问题
JWT 签名验证失败 (`JWSError JWSInvalidSignature`)
- 原因：API 密钥已过期
- 错误：`eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (旧密钥)

## ✅ 解决方案
已更新为新的匿名密钥（永不过期）

### 更新的文件
1. `src/lib/insforge.js` - 主配置文件
2. `test.html` - 测试页面

### 新密钥
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3OC0xMjM0LTU2NzgtOTBhYi1jZGVmMTIzNDU2NzgiLCJlbWFpbCI6ImFub25AaW5zZm9yZ2UuY29tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYwMjMyMzh9.POdlupKzfOgPh0eMbpD6QAUWSHG2sPEkvwzM-DFJqY0
```

## 🧪 测试
1. 刷新浏览器页面 (`http://localhost:5173/test.html`)
2. 点击"运行所有测试"按钮
3. 应该不再出现 JWT 签名错误

## 📝 说明
- 新密钥通过 InsForge MCP 工具生成
- 这是一个匿名密钥，永不过期
- 适用于客户端应用

