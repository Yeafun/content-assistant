"use client";

import { useState, useCallback } from "react";
import { canGenerate, incrementUsage, remainingGenerations } from "@/lib/usage";
import type { Platform, Mode } from "@/lib/prompts";

export default function Home() {
  const [platform, setPlatform] = useState<Platform>("xiaohongshu");
  const [mode, setMode] = useState<Mode>("generate");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [remaining, setRemaining] = useState<number | null>(null);

  // Initialize remaining count on client
  useState(() => {
    if (typeof window !== "undefined") {
      setRemaining(remainingGenerations());
    }
  });

  const handleGenerate = useCallback(async () => {
    if (!input.trim()) {
      setError(mode === "generate" ? "请输入主题或关键词" : "请输入需要优化的内容");
      return;
    }

    if (!canGenerate()) {
      setError("今日免费次数已用完，请明天再来 🙏");
      return;
    }

    setLoading(true);
    setError("");
    setOutput("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform, mode, input }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "生成失败，请重试");
        return;
      }

      incrementUsage();
      setOutput(data.content);
      setRemaining(remainingGenerations());
    } catch {
      setError("网络错误，请检查连接后重试");
    } finally {
      setLoading(false);
    }
  }, [input, platform, mode]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(output);
  }, [output]);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <h1 className="text-xl font-bold text-gray-900">✨ 创作助手</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            AI驱动的小红书 & 公众号内容创作工具
          </p>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Platform Toggle */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            选择平台
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setPlatform("xiaohongshu")}
              className={`py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                platform === "xiaohongshu"
                  ? "bg-red-500 text-white shadow-sm"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              📕 小红书
            </button>
            <button
              onClick={() => setPlatform("wechat")}
              className={`py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                platform === "wechat"
                  ? "bg-green-600 text-white shadow-sm"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              💬 公众号
            </button>
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            创作模式
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                setMode("generate");
                setInput("");
                setOutput("");
              }}
              className={`py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                mode === "generate"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              🪄 内容生成
            </button>
            <button
              onClick={() => {
                setMode("rewrite");
                setInput("");
                setOutput("");
              }}
              className={`py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                mode === "rewrite"
                  ? "bg-purple-600 text-white shadow-sm"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              ✏️ 内容优化
            </button>
          </div>
        </div>

        {/* Input */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {mode === "generate" ? "输入主题 / 关键词" : "粘贴待优化内容"}
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === "generate"
                ? platform === "xiaohongshu"
                  ? "例如：秋冬护肤好物推荐、职场穿搭分享..."
                  : "例如：2024年AI行业趋势分析、远程办公管理经验..."
                : "在这里粘贴你想优化的文章内容..."
            }
            rows={mode === "generate" ? 3 : 8}
            className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={loading || !input.trim()}
          className="w-full py-3 rounded-xl text-white font-medium text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-sm"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              AI 创作中...
            </span>
          ) : mode === "generate" ? (
            "🚀 生成内容"
          ) : (
            "🚀 优化内容"
          )}
        </button>

        {/* Usage info */}
        {remaining !== null && (
          <p className="text-center text-xs text-gray-400">
            今日剩余免费次数：{remaining}/3
          </p>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm">
            {error}
          </div>
        )}

        {/* Output */}
        {output && (
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-medium text-gray-700">生成结果</h2>
              <button
                onClick={handleCopy}
                className="text-xs px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors"
              >
                📋 复制
              </button>
            </div>
            <div className="prose prose-sm max-w-none whitespace-pre-wrap text-gray-800 leading-relaxed">
              {output}
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="text-center text-xs text-gray-400 pb-8">
          创作助手 v1.0 · AI驱动 · 内容仅供参考
        </footer>
      </main>
    </div>
  );
}
