# Deepseek R1 API Issue Report

## 🔴 Issue Summary

**Model:** `deepseek/deepseek-r1`  
**Status:** ❌ Not Available  
**Error:** `404 No allowed providers are available for the selected model`  
**HTTP Status:** `500 Internal Server Error`

## 📋 Technical Details

### API Configuration
- **Base URL:** `https://5va4gga7.us-east.insforge.app`
- **SDK:** `@insforge/sdk@latest`
- **Authentication:** Anonymous JWT token (valid, other models work)

### API Call
```javascript
const insforge = createClient({
  baseUrl: 'https://5va4gga7.us-east.insforge.app',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
});

const completion = await insforge.ai.chat.completions.create({
  model: 'deepseek/deepseek-r1',
  messages: [
    { role: 'user', content: 'Hello' }
  ],
  maxTokens: 20
});
```

### Error Response
```json
{
  "name": "InsForgeError",
  "statusCode": 500,
  "error": "INTERNAL_ERROR",
  "message": "Failed to get response: 404 No allowed providers are available for the selected model."
}
```

## 🔍 Root Cause Analysis

### Evidence

1. **Token is Valid** ✅
   - Other models (`x-ai/grok-4`, `anthropic/claude-opus-4.1`, `openai/gpt-5`) work correctly
   - Same token, same configuration

2. **Model Listed in Metadata** ✅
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
   - Model appears in backend metadata via `get-backend-metadata` MCP tool
   - But no provider is configured for this model

3. **Error Pattern**
   - Error occurs at provider selection level (404)
   - Not an authentication error (401)
   - Not a model not found error
   - Specifically: "No allowed providers are available"

### Diagnosis

The issue is **NOT**:
- ❌ Client-side configuration problem
- ❌ Authentication/authorization issue
- ❌ Network connectivity issue
- ❌ SDK usage error

The issue **IS**:
- ✅ **Backend configuration issue**: No provider configured for `deepseek/deepseek-r1` model
- ✅ The model is registered in the system but lacks an active provider

## 📊 Comparison with Working Models

| Model | Status | Provider Status |
|-------|--------|----------------|
| `x-ai/grok-4` | ✅ Works | Provider configured |
| `anthropic/claude-opus-4.1` | ✅ Works | Provider configured |
| `openai/gpt-5` | ✅ Works | Provider configured (may need retry) |
| `deepseek/deepseek-r1` | ❌ Fails | **No provider configured** |

## 🛠️ Expected Behavior

When calling `deepseek/deepseek-r1`, the system should:
1. Accept the request (authentication passes)
2. Route to a configured Deepseek provider
3. Return a completion response

## 🐛 Actual Behavior

When calling `deepseek/deepseek-r1`, the system:
1. ✅ Accepts the request (authentication passes)
2. ❌ Fails to find a provider for the model
3. ❌ Returns 500 error with "No allowed providers are available"

## 💡 Suggested Fix

### For InsForge Backend Team

1. **Check Provider Configuration**
   ```bash
   # Verify if Deepseek provider is configured
   # Check provider settings in backend admin panel
   ```

2. **Add/Enable Deepseek Provider**
   - Configure Deepseek API credentials
   - Enable provider for `deepseek/deepseek-r1` model
   - Verify provider health status

3. **Verify Model-Provider Mapping**
   - Ensure `deepseek/deepseek-r1` is mapped to an active provider
   - Check provider availability and quotas

### For Developers (Workaround)

1. **Use Fallback Model**
   ```javascript
   // In your code, use fallback when Deepseek fails
   try {
     return await callModel('deepseek/deepseek-r1', messages);
   } catch (error) {
     if (error.message.includes('No allowed providers')) {
       return await callModel('anthropic/claude-opus-4.1', messages);
     }
     throw error;
   }
   ```

2. **Check Model Availability**
   ```javascript
   // Before calling, check if model is available
   const metadata = await getBackendMetadata();
   const model = metadata.aiIntegration.models.find(
     m => m.modelId === 'deepseek/deepseek-r1'
   );
   // But this doesn't guarantee provider availability
   ```

## 📝 Test Cases

### Test 1: Direct API Call
```bash
curl -X POST https://5va4gga7.us-east.insforge.app/api/ai/chat/completions \
  -H "Authorization: Bearer <anon-key>" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "deepseek/deepseek-r1",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

**Expected:** 200 OK with completion  
**Actual:** 500 Internal Server Error

### Test 2: SDK Call
```javascript
const completion = await insforge.ai.chat.completions.create({
  model: 'deepseek/deepseek-r1',
  messages: [{ role: 'user', content: 'Hello' }]
});
```

**Expected:** Completion object  
**Actual:** InsForgeError with "No allowed providers are available"

## 🔗 Related Information

- **Backend Metadata:** Model is listed but provider missing
- **Other Models:** Work correctly with same configuration
- **Error Code:** `INTERNAL_ERROR` (500)
- **Error Message:** `404 No allowed providers are available for the selected model`

## 📞 Next Steps

1. **Report to InsForge Support**
   - Include this technical report
   - Request provider configuration for Deepseek R1
   - Ask for ETA on fix

2. **Monitor Status**
   - Check backend metadata periodically
   - Test API calls to verify when fixed

3. **Implement Workaround**
   - Use fallback models in production
   - Add retry logic with fallback

---

**Report Generated:** 2025-01-17  
**SDK Version:** `@insforge/sdk@latest`  
**Backend:** `https://5va4gga7.us-east.insforge.app`

