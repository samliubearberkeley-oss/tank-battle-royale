# Deepseek R1 API 问题报告（开发者版）

## 🔴 问题摘要

**模型:** `deepseek/deepseek-r1`  
**状态:** ❌ 不可用  
**错误:** `404 No allowed providers are available for the selected model`  
**HTTP 状态码:** `500 Internal Server Error`

## 📋 技术细节

### API 配置
- **Base URL:** `https://5va4gga7.us-east.insforge.app`
- **SDK:** `@insforge/sdk@latest`
- **认证方式:** 匿名 JWT token（已验证有效，其他模型可正常工作）

### API 调用代码
```javascript
import { createClient } from '@insforge/sdk';

const insforge = createClient({
  baseUrl: 'https://5va4gga7.us-east.insforge.app',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
});

// 调用 Deepseek R1
const completion = await insforge.ai.chat.completions.create({
  model: 'deepseek/deepseek-r1',
  messages: [
    { role: 'user', content: 'Hello' }
  ],
  maxTokens: 20
});
```

### 错误响应
```json
{
  "name": "InsForgeError",
  "statusCode": 500,
  "error": "INTERNAL_ERROR",
  "message": "Failed to get response: 404 No allowed providers are available for the selected model."
}
```

## 🔍 根本原因分析

### 证据

1. **Token 有效** ✅
   - 其他模型（`x-ai/grok-4`, `anthropic/claude-opus-4.1`, `openai/gpt-5`）使用相同 token 可正常工作
   - 说明认证配置正确

2. **模型在元数据中列出** ✅
   ```json
   {
     "aiIntegration": {
       "models": [
         {
           "modelId": "deepseek/deepseek-r1",
           "inputModality": ["text"],
           "outputModality": ["text"]
         }
       ]
     }
   }
   ```
   - 通过 `get-backend-metadata` MCP 工具查询，模型存在于后端元数据中
   - 但该模型没有配置对应的 provider

3. **错误模式分析**
   - 错误发生在 provider 选择层面（404）
   - 不是认证错误（401）
   - 不是模型不存在错误
   - 具体错误：`No allowed providers are available`

### 诊断结论

**问题不是：**
- ❌ 客户端配置问题
- ❌ 认证/授权问题
- ❌ 网络连接问题
- ❌ SDK 使用错误

**问题是：**
- ✅ **后端配置问题**：`deepseek/deepseek-r1` 模型没有配置可用的 provider
- ✅ 模型已在系统中注册，但缺少活跃的 provider

## 📊 与其他模型的对比

| 模型 | 状态 | Provider 状态 |
|------|------|---------------|
| `x-ai/grok-4` | ✅ 可用 | Provider 已配置 |
| `anthropic/claude-opus-4.1` | ✅ 可用 | Provider 已配置 |
| `openai/gpt-5` | ✅ 可用 | Provider 已配置（可能需要重试） |
| `deepseek/deepseek-r1` | ❌ 失败 | **Provider 未配置** |

## 🛠️ 预期行为

调用 `deepseek/deepseek-r1` 时，系统应该：
1. 接受请求（认证通过）
2. 路由到已配置的 Deepseek provider
3. 返回 completion 响应

## 🐛 实际行为

调用 `deepseek/deepseek-r1` 时，系统：
1. ✅ 接受请求（认证通过）
2. ❌ 无法找到该模型的 provider
3. ❌ 返回 500 错误："No allowed providers are available"

## 💡 建议的修复方案

### 对于 InsForge 后端团队

1. **检查 Provider 配置**
   ```bash
   # 验证 Deepseek provider 是否已配置
   # 检查后端管理面板中的 provider 设置
   ```

2. **添加/启用 Deepseek Provider**
   - 配置 Deepseek API 凭证
   - 为 `deepseek/deepseek-r1` 模型启用 provider
   - 验证 provider 健康状态

3. **验证模型-Provider 映射**
   - 确保 `deepseek/deepseek-r1` 映射到活跃的 provider
   - 检查 provider 可用性和配额

### 对于开发者（临时解决方案）

1. **使用备用模型**
   ```javascript
   // 在代码中，当 Deepseek 失败时使用备用模型
   async function callAIWithFallback(model, messages) {
     try {
       return await insforge.ai.chat.completions.create({
         model,
         messages
       });
     } catch (error) {
       if (error.message.includes('No allowed providers')) {
         // 使用备用模型
         return await insforge.ai.chat.completions.create({
           model: 'anthropic/claude-opus-4.1', // 备用模型
           messages
         });
       }
       throw error;
     }
   }
   ```

2. **检查模型可用性**
   ```javascript
   // 调用前检查模型是否可用（但这不能保证 provider 可用）
   const metadata = await getBackendMetadata();
   const model = metadata.aiIntegration.models.find(
     m => m.modelId === 'deepseek/deepseek-r1'
   );
   // 注意：模型存在不代表 provider 可用
   ```

## 📝 测试用例

### 测试 1: 直接 API 调用
```bash
curl -X POST https://5va4gga7.us-east.insforge.app/api/ai/chat/completions \
  -H "Authorization: Bearer <anon-key>" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "deepseek/deepseek-r1",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

**预期:** 200 OK 返回 completion  
**实际:** 500 Internal Server Error

### 测试 2: SDK 调用
```javascript
const completion = await insforge.ai.chat.completions.create({
  model: 'deepseek/deepseek-r1',
  messages: [{ role: 'user', content: 'Hello' }]
});
```

**预期:** 返回 completion 对象  
**实际:** InsForgeError，错误信息："No allowed providers are available"

## 🔗 相关信息

- **后端元数据:** 模型已列出但缺少 provider
- **其他模型:** 使用相同配置可正常工作
- **错误代码:** `INTERNAL_ERROR` (500)
- **错误消息:** `404 No allowed providers are available for the selected model`

## 📞 后续步骤

1. **向 InsForge 支持报告**
   - 包含此技术报告
   - 请求为 Deepseek R1 配置 provider
   - 询问修复时间表

2. **监控状态**
   - 定期检查后端元数据
   - 测试 API 调用以验证何时修复

3. **实施临时方案**
   - 在生产环境中使用备用模型
   - 添加带备用逻辑的重试机制

## 🔧 代码示例：带重试和备用的实现

```javascript
async function getAIDecisionWithFallback(model, messages, fallbackModel) {
  const maxRetries = 2;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      if (attempt > 0) {
        console.log(`重试 ${attempt}/${maxRetries}...`);
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      
      const completion = await insforge.ai.chat.completions.create({
        model,
        messages,
        temperature: 0.7,
        maxTokens: 150
      });
      
      return {
        success: true,
        completion,
        usedFallback: false
      };
    } catch (error) {
      // 如果是 provider 不可用错误，尝试备用模型
      if (error.message.includes('No allowed providers') && fallbackModel) {
        console.warn(`${model} 不可用，使用备用模型: ${fallbackModel}`);
        try {
          const fallbackCompletion = await insforge.ai.chat.completions.create({
            model: fallbackModel,
            messages,
            temperature: 0.7,
            maxTokens: 150
          });
          return {
            success: true,
            completion: fallbackCompletion,
            usedFallback: true,
            fallbackModel
          };
        } catch (fallbackError) {
          console.error(`备用模型 ${fallbackModel} 也失败:`, fallbackError);
        }
      }
      
      // 最后一次尝试失败
      if (attempt === maxRetries) {
        throw error;
      }
    }
  }
}

// 使用示例
try {
  const result = await getAIDecisionWithFallback(
    'deepseek/deepseek-r1',
    [{ role: 'user', content: 'Hello' }],
    'anthropic/claude-opus-4.1' // 备用模型
  );
  
  if (result.usedFallback) {
    console.log('使用了备用模型');
  }
} catch (error) {
  console.error('所有模型都失败:', error);
}
```

---

**报告生成时间:** 2025-01-17  
**SDK 版本:** `@insforge/sdk@latest`  
**后端地址:** `https://5va4gga7.us-east.insforge.app`

