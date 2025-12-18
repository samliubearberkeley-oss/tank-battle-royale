# 日志检查报告

## 📋 代码中的日志输出位置

### 数据库操作日志 (`src/services/gameDatabase.js`)

1. **createGameSession** (line 24)
   - `console.error('Error creating game session:', error)`
   - 当创建游戏会话失败时输出

2. **createGameTanks** (line 51)
   - `console.error('Error creating game tanks:', error)`
   - 当创建坦克记录失败时输出

3. **logAIDecision** (line 87)
   - `console.error('Error logging AI decision:', error)`
   - 当记录AI决策失败时输出（非致命）

4. **updateTankStats** (line 105)
   - `console.error('Error updating tank stats:', error)`
   - 当更新坦克统计失败时输出（非致命）

5. **completeGame** (line 209)
   - `console.error('Error completing game:', error)`
   - 当完成游戏失败时输出

6. **getRecentGames** (line 228)
   - `console.error('Error fetching recent games:', error)`
   - 当获取最近游戏失败时输出

7. **getGameDetails** (line 278)
   - `console.error('Error fetching game details:', error)`
   - 当获取游戏详情失败时输出

8. **trackTankAction** (line 319)
   - `console.error('Error tracking tank action:', error)`
   - 当跟踪坦克动作失败时输出（非致命）

9. **trackDamage** (line 352)
   - `console.error('Error tracking damage:', error)`
   - 当跟踪伤害失败时输出（非致命）

### 游戏状态日志 (`src/hooks/useGameState.js`)

1. **initializeGame** (line 113)
   - `console.error('Error initializing game in database:', error)`
   - 当初始化游戏数据库失败时输出（非致命）

2. **handlePlayerInput** (line 144)
   - `console.error('Error tracking player action:', err)`
   - 当跟踪玩家动作失败时输出（非致命）

3. **processAIDecisions** (line 227)
   - `console.error('Error tracking AI action:', err)`
   - 当跟踪AI动作失败时输出（非致命）

4. **processAIDecisions** (line 255)
   - `console.error(\`AI decision error for ${tank.name}:\`, error)`
   - 当AI决策出错时输出

5. **游戏循环** (line 304, 315, 319)
   - `console.error('Error tracking damage taken:', err)`
   - `console.error('Error tracking damage dealt:', err)`
   - `console.error('Error tracking shot hit:', err)`
   - 当跟踪伤害失败时输出（非致命）

6. **completeGame** (line 329)
   - `console.error('Error completing game:', err)`
   - 当完成游戏失败时输出

### AI决策日志 (`src/lib/insforge.js`)

1. **getAIDecision** (line 126, 129, 135, 140, 143, 150)
   - `console.log(\`[${tankConfig.name}] Calling primary model: ${tankConfig.model}\`)`
   - `console.log(\`[${tankConfig.name}] Response from ${tankConfig.model}:\`, response)`
   - `console.warn(\`[${tankConfig.name}] Primary model (${tankConfig.model}) failed:\`, primaryError.message)`
   - `console.log(\`[${tankConfig.name}] Trying fallback model: ${tankConfig.fallbackModel}\`)`
   - `console.log(\`[${tankConfig.name}] Response from fallback ${tankConfig.fallbackModel}:\`, response)`
   - `console.error(\`[${tankConfig.name}] Fallback model also failed:\`, fallbackError.message)`
   - AI模型调用的详细日志

2. **parseAIResponse** (line 225)
   - `console.warn(\`[${tankName}] Failed to parse AI response:\`, response)`
   - 当解析AI响应失败时输出

## 🔍 如何检查日志

### 方法1: 浏览器控制台
1. 打开浏览器开发者工具 (F12)
2. 切换到 Console 标签
3. 运行游戏，观察日志输出

### 方法2: 终端日志
开发服务器输出在终端中，可以查看：
- Vite 构建信息
- 热更新日志
- 错误信息

### 方法3: 检查特定错误
在浏览器控制台中搜索：
- `Error creating game session`
- `Error logging AI decision`
- `Error tracking`
- `Error completing game`

## ✅ 日志健康检查

### 正常情况下的日志
- ✅ AI模型调用日志（正常）
- ✅ AI决策响应日志（正常）
- ✅ 无错误日志（理想情况）

### 需要注意的日志
- ⚠️ `Error logging AI decision` - 非致命，游戏继续
- ⚠️ `Error tracking tank action` - 非致命，游戏继续
- ⚠️ `Error tracking damage` - 非致命，游戏继续

### 严重错误日志
- ❌ `Error creating game session` - 游戏无法开始
- ❌ `Error creating game tanks` - 游戏无法开始
- ❌ `Error completing game` - 游戏结果无法保存

## 📊 日志级别

1. **INFO** - 正常操作日志（AI调用、响应）
2. **WARN** - 警告（fallback使用、解析失败）
3. **ERROR** - 错误（数据库操作失败）

## 🛠️ 调试建议

如果看到错误日志：
1. 检查网络连接
2. 检查 InsForge 服务状态
3. 检查数据库表结构是否正确
4. 检查 API 密钥是否有效
5. 查看完整的错误堆栈信息

