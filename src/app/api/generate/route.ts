import { NextRequest, NextResponse } from "next/server";
import { PLATFORM_PROMPTS, Platform, Mode } from "@/lib/prompts";

export async function POST(req: NextRequest) {
  try {
    const { platform, mode, input } = (await req.json()) as {
      platform: Platform;
      mode: Mode;
      input: string;
    };

    if (!platform || !mode || !input?.trim()) {
      return NextResponse.json(
        { error: "缺少必要参数" },
        { status: 400 }
      );
    }

    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey || apiKey === "your_api_key_here") {
      return NextResponse.json(
        { error: "请先配置 DeepSeek API Key（在 .env.local 文件中设置 DEEPSEEK_API_KEY）" },
        { status: 500 }
      );
    }

    const systemPrompt = PLATFORM_PROMPTS[platform][mode];
    const userMessage =
      mode === "generate"
        ? `主题/关键词：${input}`
        : `请优化以下内容：\n\n${input}`;

    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
        temperature: 0.8,
        max_tokens: 2048,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("DeepSeek API error:", response.status, errorData);
      return NextResponse.json(
        { error: `AI 服务出错 (${response.status})，请稍后重试` },
        { status: 502 }
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    return NextResponse.json({ content });
  } catch (error) {
    console.error("Generation error:", error);
    return NextResponse.json(
      { error: "服务器内部错误，请稍后重试" },
      { status: 500 }
    );
  }
}
