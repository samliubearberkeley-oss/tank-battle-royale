# 游戏资产存储说明

## 📦 Storage Bucket: `game-assets`

所有游戏资产都存储在 InsForge Storage 的 `game-assets` bucket 中。

## 📁 资产结构

### 1. 坦克图片 (`tanks/`)
- `tanks/tank1.png` - Grok 4 坦克图片
- `tanks/tank2.png` - Deepseek R1 坦克图片
- `tanks/tank3.png` - Claude Opus 4.1 坦克图片
- `tanks/tank4.png` - GPT 5 坦克图片

### 2. 图标 (`tank-icon.svg`)
- `tank-icon.svg` - 游戏图标

### 3. 游戏截图 (`screenshots/`)
- `screenshots/{gameId}/final-{timestamp}.png` - 游戏结束截图
- `screenshots/{gameId}/gameplay-{timestamp}.png` - 游戏进行中截图

### 4. 回放数据 (`replays/`)
- `replays/{gameId}/replay-{timestamp}.json` - 游戏回放数据

## 🔧 使用方法

### 初始化资产（应用启动时）
```javascript
import { initializeAssets } from './services/assetStorage';

// 在 App.jsx 中调用
useEffect(() => {
  initializeAssets().then(result => {
    if (result.success) {
      console.log('✅ Game assets initialized');
    }
  });
}, []);
```

### 上传资产
```javascript
import { uploadAsset, uploadAssets } from './services/assetStorage';

// 上传单个文件
const url = await uploadAsset(file, 'tanks/tank1.png');

// 上传多个文件
const results = await uploadAssets([
  { file: file1, path: 'tanks/tank1.png' },
  { file: file2, path: 'tanks/tank2.png' }
]);
```

### 捕获并上传截图
```javascript
import { captureAndUploadScreenshot } from './services/assetStorage';

const url = await captureAndUploadScreenshot(canvas, gameId, 'final');
```

### 上传回放数据
```javascript
import { uploadReplayData } from './services/assetStorage';

const replayData = {
  gameId: '...',
  winner: {...},
  rankings: [...],
  tanks: [...],
  totalTurns: 10,
  replay: [...]
};

const url = await uploadReplayData(replayData, gameId);
```

### 获取资产URL
```javascript
import { getAssetUrl } from './services/assetStorage';

const url = getAssetUrl('tanks/tank1.png');
```

## 🎮 自动功能

### 应用启动时
- ✅ 自动上传所有坦克图片到 storage
- ✅ 自动上传游戏图标到 storage

### 游戏结束时
- ✅ 自动捕获游戏结束截图并上传
- ✅ 自动保存回放数据并上传
- ✅ 截图和回放URL保存到 `game_results` 表

## 📊 数据库关联

`game_results` 表包含：
- `screenshot_url` - 游戏结束截图URL
- `replay_url` - 游戏回放数据URL

## 🔗 公共访问

所有资产都存储在公共 bucket 中，可以通过以下方式访问：
```
https://5va4gga7.us-east.insforge.app/storage/v1/object/public/game-assets/{path}
```

## 📝 注意事项

1. **资产初始化**：应用启动时会自动上传资产，如果资产已存在则会被覆盖（upsert: true）
2. **截图捕获**：游戏结束时自动捕获，需要 canvas ref 可用
3. **回放数据**：包含完整的游戏状态历史，可用于回放
4. **错误处理**：资产上传失败不会中断游戏，只会在控制台记录错误

