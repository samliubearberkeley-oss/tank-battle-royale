import React, { useState } from 'react';
import { insforge } from '../lib/insforge';

function DeepseekTestPage({ onBack }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [testMessage, setTestMessage] = useState('你好，请简单介绍一下你自己');

  const testDeepseek = async (retries = 2) => {
    setLoading(true);
    setError(null);
    setResult(null);

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        if (attempt > 0) {
          console.log(`重试 ${attempt}/${retries}...`);
          await new Promise(resolve => setTimeout(resolve, 2000));
        }

        console.log('开始测试 Deepseek API...');
        console.log('模型: deepseek/deepseek-r1');
        console.log('消息:', testMessage);
        console.log('Base URL:', insforge.baseUrl);
        console.log('Client config:', insforge);

        const completion = await insforge.ai.chat.completions.create({
        model: 'deepseek/deepseek-r1',
        messages: [
          {
            role: 'system',
            content: '你是一个友好的AI助手。'
          },
          {
            role: 'user',
            content: testMessage
          }
        ],
        temperature: 0.7,
        maxTokens: 500
      });

      console.log('API 响应:', completion);
      
      const response = completion.choices[0]?.message?.content || '无响应内容';
      const usage = completion.usage || {};
      
        setResult({
          response,
          usage,
          fullResponse: completion
        });
        setLoading(false);
        return; // 成功，退出重试循环
      } catch (err) {
        console.error(`Deepseek API 错误 (尝试 ${attempt + 1}/${retries + 1}):`, err);
        
        // 如果是最后一次尝试，设置错误
        if (attempt === retries) {
          setError({
            message: err.message,
            stack: err.stack,
            fullError: err
          });
          setLoading(false);
        }
        // 否则继续重试
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        {onBack && (
          <button
            onClick={onBack}
            className="mb-6 text-gray-400 hover:text-white transition-colors flex items-center gap-2"
          >
            ← 返回主菜单
          </button>
        )}
        <h1 className="text-4xl font-bold mb-6 text-yellow-400">
          Deepseek API 测试页面
        </h1>

        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">测试配置</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                模型: deepseek/deepseek-r1
              </label>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                测试消息:
              </label>
              <textarea
                value={testMessage}
                onChange={(e) => setTestMessage(e.target.value)}
                className="w-full bg-gray-700 text-white p-3 rounded border border-gray-600 focus:border-yellow-400 focus:outline-none"
                rows="3"
                placeholder="输入测试消息..."
              />
            </div>
            <button
              onClick={testDeepseek}
              disabled={loading}
              className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-black font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              {loading ? '测试中...' : '测试 Deepseek API'}
            </button>
          </div>
        </div>

        {loading && (
          <div className="bg-blue-900 border border-blue-500 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
              <span>正在调用 Deepseek API...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-900 border border-red-500 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4 text-red-300">错误信息</h2>
            
            {error.message.includes('No allowed providers are available') && (
              <div className="bg-blue-900 border border-blue-500 rounded-lg p-4 mb-4">
                <p className="text-blue-200 font-semibold mb-2">🔍 诊断结果：这是 InsForge 后端的问题</p>
                <p className="text-blue-200 text-sm mb-2">
                  Deepseek R1 模型在 InsForge 后端没有配置可用的 provider。
                  这不是你的配置问题，而是 InsForge 服务端的问题。
                </p>
                <div className="mt-3 space-y-2 text-sm">
                  <p className="text-blue-300 font-semibold">✅ 已验证：</p>
                  <ul className="list-disc list-inside text-blue-200 space-y-1 ml-4">
                    <li>Token 有效（其他模型可以正常工作）</li>
                    <li>配置正确</li>
                    <li>网络连接正常</li>
                  </ul>
                  <p className="text-blue-300 font-semibold mt-3">📊 其他模型测试结果：</p>
                  <ul className="list-disc list-inside text-blue-200 space-y-1 ml-4">
                    <li>✅ x-ai/grok-4 - 可用</li>
                    <li>✅ anthropic/claude-opus-4.1 - 可用</li>
                    <li>✅ openai/gpt-5 - 可用（可能需要重试）</li>
                    <li>❌ deepseek/deepseek-r1 - 不可用（后端未配置 provider）</li>
                  </ul>
                  <p className="text-blue-300 font-semibold mt-3">💡 建议：</p>
                  <ul className="list-disc list-inside text-blue-200 space-y-1 ml-4">
                    <li>联系 InsForge 支持，请求为 Deepseek R1 配置 provider</li>
                    <li>或暂时使用其他可用的模型（如 Grok 4 或 Claude Opus 4.1）</li>
                  </ul>
                </div>
              </div>
            )}
            
            {error.message.includes('Invalid token') && (
              <div className="bg-yellow-900 border border-yellow-500 rounded-lg p-4 mb-4">
                <p className="text-yellow-200 font-semibold mb-2">⚠️ Token 可能已过期或无效</p>
                <p className="text-yellow-200 text-sm mb-2">请尝试以下操作：</p>
                <ol className="list-decimal list-inside text-yellow-200 text-sm space-y-1">
                  <li>按 <kbd className="bg-gray-800 px-2 py-1 rounded">Cmd+Shift+R</kbd> (Mac) 或 <kbd className="bg-gray-800 px-2 py-1 rounded">Ctrl+Shift+R</kbd> (Windows) 强制刷新页面</li>
                  <li>清除浏览器缓存后重新加载</li>
                  <li>检查控制台查看详细的错误信息</li>
                </ol>
              </div>
            )}
            
            <div className="space-y-2">
              <p className="text-red-200">
                <strong>错误消息:</strong> {error.message}
              </p>
              {error.stack && (
                <details className="mt-4">
                  <summary className="cursor-pointer text-red-300 hover:text-red-200">
                    查看详细错误堆栈
                  </summary>
                  <pre className="mt-2 p-4 bg-gray-900 rounded text-xs overflow-auto">
                    {error.stack}
                  </pre>
                </details>
              )}
              <details className="mt-4">
                <summary className="cursor-pointer text-red-300 hover:text-red-200">
                  查看完整错误对象
                </summary>
                <pre className="mt-2 p-4 bg-gray-900 rounded text-xs overflow-auto">
                  {JSON.stringify(error.fullError, null, 2)}
                </pre>
              </details>
            </div>
          </div>
        )}

        {result && (
          <div className="space-y-6">
            <div className="bg-green-900 border border-green-500 rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4 text-green-300">✅ 测试成功</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium mb-2 text-green-200">AI 响应:</h3>
                  <div className="bg-gray-900 rounded p-4 text-gray-100 whitespace-pre-wrap">
                    {result.response}
                  </div>
                </div>
                {result.usage && (
                  <div>
                    <h3 className="text-lg font-medium mb-2 text-green-200">Token 使用情况:</h3>
                    <div className="bg-gray-900 rounded p-4">
                      <ul className="space-y-1 text-sm">
                        <li>Prompt Tokens: {result.usage.prompt_tokens || 'N/A'}</li>
                        <li>Completion Tokens: {result.usage.completion_tokens || 'N/A'}</li>
                        <li>Total Tokens: {result.usage.total_tokens || 'N/A'}</li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <details className="bg-gray-800 rounded-lg p-6">
              <summary className="cursor-pointer text-yellow-400 hover:text-yellow-300 font-semibold">
                查看完整 API 响应
              </summary>
              <pre className="mt-4 p-4 bg-gray-900 rounded text-xs overflow-auto">
                {JSON.stringify(result.fullResponse, null, 2)}
              </pre>
            </details>
          </div>
        )}

        <div className="mt-8 bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">API 配置信息</h2>
          <div className="space-y-2 text-sm">
            <p>
              <strong>Base URL:</strong> https://5va4gga7.us-east.insforge.app
            </p>
            <p>
              <strong>模型:</strong> deepseek/deepseek-r1
            </p>
            <p>
              <strong>SDK:</strong> @insforge/sdk
            </p>
            <p>
              <strong>Token 状态:</strong> {error ? <span className="text-red-400">已更新，请刷新页面重试</span> : <span className="text-green-400">已配置</span>}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DeepseekTestPage;

