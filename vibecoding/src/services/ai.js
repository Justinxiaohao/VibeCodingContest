/**
 * 阿里云百炼 AI 服务封装
 * 使用 OpenAI 兼容模式调用通义千问模型
 */

import OpenAI from "openai";
import {
  SYSTEM_PROMPT,
  buildUserPrompt,
  validateRecipeData,
  enhanceRecipes,
} from "./recipePrompt";

// 创建 OpenAI 客户端实例
const client = new OpenAI({
  apiKey: import.meta.env.VITE_DASHSCOPE_API_KEY,
  baseURL: import.meta.env.VITE_AI_BASE_URL,
  dangerouslyAllowBrowser: true,
  timeout: parseInt(import.meta.env.VITE_AI_TIMEOUT) || 30000,
});

const MAX_RETRIES = parseInt(import.meta.env.VITE_AI_MAX_RETRIES) || 3;
const RETRY_DELAY = 1000; // 初始重试延迟（毫秒）

/**
 * 延迟函数
 * @param {number} ms - 延迟毫秒数
 */
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * 指数退避延迟
 * @param {number} attempt - 当前尝试次数
 */
function getRetryDelay(attempt) {
  return RETRY_DELAY * Math.pow(2, attempt);
}

/**
 * 生成食谱
 * @param {Array} ingredients - 食材列表 [{name, quantity, unit}, ...]
 * @param {Object} preferences - 用户偏好 {cuisine, taste, timeLimit, difficulty, servings}
 * @param {AbortSignal} signal - 用于取消请求的信号
 * @param {number} retryCount - 剩余重试次数
 * @returns {Promise<Array>} 食谱列表
 */
export async function generateRecipes(
  ingredients,
  preferences = {},
  signal = null,
  retryCount = MAX_RETRIES,
) {
  // 验证输入
  if (!ingredients || ingredients.length === 0) {
    throw new Error("请至少提供一种食材");
  }

  // 构建提示词
  const userPrompt = buildUserPrompt(ingredients, preferences);

  try {
    // 调用 AI API
    const response = await client.chat.completions.create(
      {
        model: import.meta.env.VITE_AI_MODEL || "qwen3-max",
        messages: [
          {
            role: "system",
            content: SYSTEM_PROMPT,
          },
          {
            role: "user",
            content: userPrompt,
          },
        ],
        temperature: 0.7, // 适度创造性
        max_tokens: 2000,
        response_format: { type: "json_object" }, // 要求返回 JSON 格式
      },
      {
        signal, // 传递取消信号
      },
    );

    // 解析响应
    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("AI 返回内容为空");
    }

    // 验证和解析数据
    const validation = validateRecipeData(content);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    // 增强数据
    const enhancedRecipes = enhanceRecipes(validation.data, ingredients);

    return enhancedRecipes;
  } catch (error) {
    // 处理取消请求
    if (error.name === "AbortError" || signal?.aborted) {
      throw new Error("REQUEST_CANCELLED");
    }

    // 处理 OpenAI 特定的错误
    if (error.status) {
      switch (error.status) {
        case 401:
          throw new Error("API_KEY_INVALID");
        case 429:
          throw new Error("RATE_LIMITED");
        case 500:
        case 502:
        case 503:
        case 504:
          // 服务器错误，尝试重试
          if (retryCount > 0) {
            console.warn(
              `AI 服务错误 (${error.status})，${retryCount} 次重试中...`,
            );
            await delay(getRetryDelay(MAX_RETRIES - retryCount));
            return generateRecipes(
              ingredients,
              preferences,
              signal,
              retryCount - 1,
            );
          }
          throw new Error("AI_SERVICE_ERROR");
        default:
          throw new Error(`AI_API_ERROR_${error.status}`);
      }
    }

    // 处理超时错误
    if (error.message?.includes("timeout") || error.code === "ECONNABORTED") {
      if (retryCount > 0) {
        console.warn(`请求超时，${retryCount} 次重试中...`);
        await delay(getRetryDelay(MAX_RETRIES - retryCount));
        return generateRecipes(
          ingredients,
          preferences,
          signal,
          retryCount - 1,
        );
      }
      throw new Error("TIMEOUT");
    }

    // 处理网络错误
    if (error.message?.includes("network") || error.code === "ECONNREFUSED") {
      if (retryCount > 0) {
        console.warn(`网络错误，${retryCount} 次重试中...`);
        await delay(getRetryDelay(MAX_RETRIES - retryCount));
        return generateRecipes(
          ingredients,
          preferences,
          signal,
          retryCount - 1,
        );
      }
      throw new Error("NETWORK_ERROR");
    }

    // 其他错误，尝试重试
    if (retryCount > 0) {
      console.warn(`生成失败: ${error.message}，${retryCount} 次重试中...`);
      await delay(getRetryDelay(MAX_RETRIES - retryCount));
      return generateRecipes(ingredients, preferences, signal, retryCount - 1);
    }

    // 重试耗尽，抛出原始错误
    throw error;
  }
}

/**
 * 获取友好的错误信息
 * @param {Error} error - 错误对象
 * @returns {string} 用户友好的错误信息
 */
export function getErrorMessage(error) {
  const errorCode = error.message || error;

  const errorMessages = {
    REQUEST_CANCELLED: "已取消生成",
    API_KEY_INVALID: "API 密钥无效，请检查配置",
    RATE_LIMITED: "请求过于频繁，请稍后再试",
    AI_SERVICE_ERROR: "AI 服务暂时不可用，请稍后重试",
    TIMEOUT: "请求超时，请检查网络后重试",
    NETWORK_ERROR: "网络连接失败，请检查网络设置",
    AI_API_ERROR_400: "请求参数错误，请检查输入",
    AI_API_ERROR_403: "访问被拒绝，请检查 API 权限",
    AI_API_ERROR_404: "服务未找到，请检查配置",
    AI_API_ERROR_413: "请求内容过长，请减少食材数量",
    AI_API_ERROR_422: "请求格式错误，请重试",
  };

  // 检查是否是已知的错误代码
  for (const [code, message] of Object.entries(errorMessages)) {
    if (errorCode.includes(code)) {
      return message;
    }
  }

  // 返回通用错误信息
  return error.message || "生成食谱失败，请重试";
}

/**
 * 流式生成食谱（用于未来扩展）
 * @param {Array} ingredients - 食材列表
 * @param {Object} preferences - 用户偏好
 * @param {Function} onChunk - 每次接收到数据时的回调
 */
export async function generateRecipesStream(
  ingredients,
  preferences = {},
  onChunk,
) {
  const userPrompt = buildUserPrompt(ingredients, preferences);

  const stream = await client.chat.completions.create({
    model: import.meta.env.VITE_AI_MODEL || "qwen3-max",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.7,
    stream: true,
  });

  let fullContent = "";

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || "";
    fullContent += content;
    onChunk?.(content, fullContent);
  }

  // 验证最终数据
  const validation = validateRecipeData(fullContent);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  return enhanceRecipes(validation.data, ingredients);
}
