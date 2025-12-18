# Tank Battle Royale - Database Schema

本文档描述了 Tank Battle Royale 游戏在 InsForge 平台上的数据库结构和存储设计。

## 📊 数据库表结构

### 1. `games` - 游戏会话表

存储每场游戏的会话信息。

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | UUID | 主键，游戏唯一标识 |
| `game_mode` | VARCHAR(20) | 游戏模式：'player' 或 'ai_battle' |
| `player_tank_id` | VARCHAR(20) | 玩家选择的坦克ID（仅玩家模式） |
| `status` | VARCHAR(20) | 游戏状态：'active', 'completed', 'cancelled' |
| `winner_tank_id` | VARCHAR(20) | 获胜坦克ID |
| `started_at` | TIMESTAMPTZ | 游戏开始时间 |
| `ended_at` | TIMESTAMPTZ | 游戏结束时间 |
| `duration_seconds` | INTEGER | 游戏持续时间（秒） |
| `total_turns` | INTEGER | 总回合数 |
| `created_at` | TIMESTAMPTZ | 记录创建时间 |
| `updated_at` | TIMESTAMPTZ | 记录更新时间 |

**索引：**
- `idx_games_status` - 按状态查询
- `idx_games_started_at` - 按开始时间排序

---

### 2. `game_tanks` - 游戏坦克表

存储每场游戏中每个坦克的状态和统计数据。

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | UUID | 主键 |
| `game_id` | UUID | 外键，关联到 `games.id` |
| `tank_id` | VARCHAR(20) | 坦克ID：'tank1', 'tank2', 'tank3', 'tank4' |
| `tank_name` | VARCHAR(50) | 坦克名称（如 'Grok 4'） |
| `ai_model` | VARCHAR(100) | AI模型名称 |
| `is_player` | BOOLEAN | 是否为玩家控制的坦克 |
| `initial_hp` | INTEGER | 初始HP（默认100） |
| `final_hp` | INTEGER | 最终HP |
| `final_position_x` | INTEGER | 最终位置X坐标 |
| `final_position_y` | INTEGER | 最终位置Y坐标 |
| `rank` | INTEGER | 最终排名（1-4） |
| `damage_dealt` | INTEGER | 造成的总伤害 |
| `damage_taken` | INTEGER | 受到的总伤害 |
| `shots_fired` | INTEGER | 发射的子弹数 |
| `shots_hit` | INTEGER | 命中的子弹数 |
| `moves_made` | INTEGER | 移动次数 |
| `created_at` | TIMESTAMPTZ | 记录创建时间 |

**索引：**
- `idx_game_tanks_game_id` - 按游戏ID查询
- `idx_game_tanks_tank_id` - 按坦克ID查询

**外键：**
- `game_id` → `games.id` (CASCADE DELETE)

---

### 3. `ai_decisions` - AI决策日志表

记录所有AI坦克的决策过程，用于分析和回放。

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | UUID | 主键 |
| `game_id` | UUID | 外键，关联到 `games.id` |
| `game_tank_id` | UUID | 外键，关联到 `game_tanks.id` |
| `turn_number` | INTEGER | 回合编号 |
| `tank_id` | VARCHAR(20) | 坦克ID |
| `tank_name` | VARCHAR(50) | 坦克名称 |
| `ai_model` | VARCHAR(100) | 使用的AI模型 |
| `action` | VARCHAR(10) | 动作：'move' 或 'shoot' |
| `direction` | VARCHAR(10) | 方向：'up', 'down', 'left', 'right' |
| `reasoning` | TEXT | AI的决策理由 |
| `tank_position_x` | INTEGER | 决策时坦克的X坐标 |
| `tank_position_y` | INTEGER | 决策时坦克的Y坐标 |
| `tank_hp` | INTEGER | 决策时坦克的HP |
| `used_fallback` | BOOLEAN | 是否使用了备用模型 |
| `fallback_model` | VARCHAR(100) | 备用模型名称（如果使用） |
| `decision_timestamp` | TIMESTAMPTZ | 决策时间戳 |
| `created_at` | TIMESTAMPTZ | 记录创建时间 |

**索引：**
- `idx_ai_decisions_game_id` - 按游戏ID查询
- `idx_ai_decisions_tank_id` - 按坦克ID查询
- `idx_ai_decisions_turn` - 按游戏和回合查询

**外键：**
- `game_id` → `games.id` (CASCADE DELETE)
- `game_tank_id` → `game_tanks.id` (CASCADE DELETE)

---

### 4. `game_results` - 游戏结果表

存储游戏的最终结果和排行榜。

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | UUID | 主键 |
| `game_id` | UUID | 外键，关联到 `games.id`（唯一） |
| `winner_tank_id` | VARCHAR(20) | 获胜坦克ID |
| `winner_tank_name` | VARCHAR(50) | 获胜坦克名称 |
| `rankings` | JSONB | 排行榜数据（JSON数组） |
| `statistics` | JSONB | 游戏统计数据（JSON对象） |
| `screenshot_url` | TEXT | 游戏结束截图URL（存储在 storage） |
| `replay_url` | TEXT | 游戏回放数据URL（存储在 storage） |
| `created_at` | TIMESTAMPTZ | 记录创建时间 |

**rankings JSON 结构：**
```json
[
  {
    "rank": 1,
    "tank_id": "tank1",
    "tank_name": "Grok 4",
    "final_hp": 60,
    "position": { "x": 10, "y": 15 }
  },
  ...
]
```

**statistics JSON 结构：**
```json
{
  "total_turns": 45,
  "duration_seconds": 120,
  "tanks_alive_at_end": 1,
  "tanks_destroyed": 3
}
```

**索引：**
- `idx_game_results_game_id` - 按游戏ID查询

**外键：**
- `game_id` → `games.id` (CASCADE DELETE)

---

## 🗄️ 存储桶

### `game-assets` - 游戏资源存储桶

用于存储游戏相关的文件资源。

**用途：**
- 游戏截图
- 回放数据文件
- 游戏统计报告
- 其他游戏相关资源

**配置：**
- 类型：PUBLIC（公开访问）
- 可通过 `/api/storage/buckets/game-assets/objects/:objectKey` 访问

---

## 🔄 数据流程

### 游戏开始流程

1. **创建游戏会话**
   ```javascript
   const game = await createGameSession('ai_battle', null);
   ```

2. **创建坦克记录**
   ```javascript
   const gameTanks = await createGameTanks(game.id, tanks);
   ```

### 游戏进行流程

1. **记录AI决策**
   ```javascript
   await logAIDecision(gameId, gameTankId, turnNumber, tank, decision, usedFallback, fallbackModel);
   ```

2. **跟踪坦克动作**
   ```javascript
   await trackTankAction(gameTankId, 'move', false);
   await trackTankAction(gameTankId, 'shoot', true); // hit = true
   ```

3. **跟踪伤害**
   ```javascript
   await trackDamage(gameTankId, damageDealt, damageTaken);
   ```

### 游戏结束流程

1. **完成游戏并保存结果**
   ```javascript
   await completeGame(gameId, winner, rankings, tanks, totalTurns);
   ```

---

## 📈 查询示例

### 获取最近的游戏

```javascript
const recentGames = await getRecentGames(10);
```

### 获取游戏详情

```javascript
const gameDetails = await getGameDetails(gameId);
// 返回：{ game, tanks, decisions, result }
```

### 查询特定坦克的决策历史

```sql
SELECT * FROM ai_decisions 
WHERE tank_id = 'tank1' 
ORDER BY decision_timestamp DESC 
LIMIT 50;
```

### 查询使用fallback的决策

```sql
SELECT * FROM ai_decisions 
WHERE used_fallback = true 
ORDER BY decision_timestamp DESC;
```

### 统计各AI模型的胜率

```sql
SELECT 
  gt.tank_name,
  gt.ai_model,
  COUNT(*) FILTER (WHERE g.winner_tank_id = gt.tank_id) as wins,
  COUNT(*) as total_games,
  ROUND(100.0 * COUNT(*) FILTER (WHERE g.winner_tank_id = gt.tank_id) / COUNT(*), 2) as win_rate
FROM game_tanks gt
JOIN games g ON gt.game_id = g.id
WHERE g.status = 'completed'
GROUP BY gt.tank_name, gt.ai_model
ORDER BY win_rate DESC;
```

---

## 🔐 权限和安全

当前所有表都**未启用 RLS (Row Level Security)**，这意味着：
- 所有通过 InsForge SDK 的请求都可以访问数据
- 使用 anon key 可以读取和写入数据
- 如果需要用户级别的数据隔离，需要启用 RLS 并配置策略

**建议：**
- 对于生产环境，考虑启用 RLS
- 为不同用户创建不同的游戏会话
- 添加用户认证和授权

---

## 📝 注意事项

1. **级联删除**：删除游戏记录会自动删除相关的坦克、决策和结果记录
2. **异步操作**：所有数据库操作都是异步的，不会阻塞游戏循环
3. **错误处理**：数据库操作失败不会中断游戏，只会在控制台记录错误
4. **性能**：使用索引优化查询性能，大量数据时考虑分页

---

## 🛠️ 维护

### 清理旧数据

```sql
-- 删除30天前的已完成游戏
DELETE FROM games 
WHERE status = 'completed' 
AND ended_at < NOW() - INTERVAL '30 days';
```

### 备份重要数据

定期备份 `game_results` 表以保留历史统计数据。

---

## 📚 相关文件

- `src/services/gameDatabase.js` - 数据库服务函数
- `src/hooks/useGameState.js` - 游戏状态管理（集成数据库）
- `src/lib/insforge.js` - InsForge SDK 配置


