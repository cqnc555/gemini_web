import { GoogleGenAI } from "@google/genai";

export async function onRequest(context) {
  // 1. 处理跨域预检请求 (OPTIONS)
  if (context.request.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }

  if (context.request.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    // 2. 从 Cloudflare 环境变量获取 API Key
    const apiKey = context.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "服务器未配置 GEMINI_API_KEY 环境变量。" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    // 3. 获取前端传来的聊天内容
    const { contents } = await context.request.json();

    // 4. 实例化最新版 Google GenAI 客户端
    const ai = new GoogleGenAI({ apiKey: apiKey });

    // 5. 调用最新 API (使用你指定的 gemini-3.5-flash 模型)
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
    });

    // 6. 将生成的文本返回给前端 (新版 SDK 直接提供了 response.text，极其方便)
    return new Response(JSON.stringify({ text: response.text }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });

  } catch (error) {
    return new Response(
      JSON.stringify({ error: "服务器内部错误: " + error.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}