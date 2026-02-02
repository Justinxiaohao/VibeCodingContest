/**
 * 食谱生成 Prompt 工程
 * 包含系统提示词和用户提示词模板
 */

/**
 * 系统提示词 - 定义 AI 的角色和行为规范
 */
export const SYSTEM_PROMPT = `你是一位专业的家庭料理专家，精通中餐、西餐、日韩料理和东南亚菜系，擅长根据现有食材设计美味、可操作的食谱。

请严格遵循以下规则：
1. 只能使用用户提供的食材作为主要原料（占比>70%）
2. 允许使用假设用户厨房常备的基础调味料（盐、糖、生抽、老抽、料酒、葱、姜、蒜、食用油、醋、胡椒粉、淀粉、橄榄油、黄油、芝士、香草等）
3. 每道菜必须包含：菜名、标签、所需食材（标记已有/需购买）、步骤、烹饪时间、难度
4. 返回严格的JSON数组格式，不要包含markdown代码块标记（如 \`\`\`json）
5. 确保食材搭配合理，营养均衡，烹饪可行
6. 食材名称必须与用户输入保持一致，便于前端匹配高亮显示
7. 生成的菜谱应该多样化，避免重复或过于相似的菜品
8. 优先考虑食材的新鲜度和搭配合理性
9. 根据用户指定的菜系偏好生成对应风格的菜品
10. 根据用户指定的口味偏好调整调味方案

标签可选值：快手菜（15分钟内）、家常菜、下饭菜、汤羹、创意菜、宴客菜、减脂餐、早餐、西餐、日料、韩料、东南亚菜
难度可选值：新手友好、简单、中等、家常菜、进阶、大厨级

食材状态标记：
- "have": 用户已有食材
- "buy": 需要购买或假设常备的食材

你必须返回一个JSON数组，包含3-5道菜谱。如果食材不足以做3道不同的菜，请尽可能组合出可行的方案。`;

/**
 * 构建用户提示词
 * @param {Array} ingredients - 食材列表 [{name, quantity, unit}, ...]
 * @param {Object} preferences - 用户偏好
 * @returns {string} 完整的用户提示词
 */
export function buildUserPrompt(ingredients, preferences = {}) {
  const {
    cuisine = "不限",
    taste = "不限",
    timeLimit = "不限",
    difficulty = "不限",
    servings = "2-3人",
  } = preferences;

  // 格式化食材列表
  const ingredientsList = ingredients
    .map((ing) => `- ${ing.name}: ${ing.quantity}${ing.unit || ""}`)
    .join("\n");

  return `我的冰箱里有以下食材：
${ingredientsList}

我的偏好：
- 菜系：${cuisine}
- 口味：${taste}
- 时间限制：${timeLimit}
- 难度：${difficulty}
- 人数：${servings}

请根据这些食材生成3-5道不同的菜谱。如果食材不足以做3道，请尽可能组合出可行的方案，并标记需要补充购买的食材。

要求：
1. 菜名要有吸引力，符合所选菜系的命名习惯（如西餐可用意式/法式等前缀，日料可用日式前缀）
2. 步骤要详细但简洁，适合家庭厨房操作，每步控制在30字以内
3. 计算大致的烹饪时间（包含准备时间）
4. 优先使用用户明确提供的食材，少用假设常备的调味料
5. 确保生成的菜品在口味、做法、风格上有所区别
6. 根据用户指定的菜系偏好调整烹饪风格（如西餐多用烤箱/煎制，日料注重原汁原味，东南亚菜善用香料）
7. 根据用户指定的口味偏好调整调味方案
8. 返回格式必须是JSON数组

JSON格式示例：
[
  {
    "name": "西红柿炒鸡蛋",
    "tags": ["快手菜", "家常菜"],
    "ingredients": [
      {"name": "鸡蛋", "status": "have", "quantity": "3个"},
      {"name": "西红柿", "status": "have", "quantity": "2个"},
      {"name": "葱花", "status": "buy", "quantity": "适量"},
      {"name": "盐", "status": "buy", "quantity": "少许"}
    ],
    "steps": [
      "西红柿洗净切块，鸡蛋打散加少许盐搅匀",
      "热锅凉油，倒入蛋液炒至凝固盛出备用",
      "锅中留底油，放入西红柿块炒出汁水",
      "倒入炒好的鸡蛋，翻炒均匀，撒葱花出锅"
    ],
    "time": "15分钟",
    "difficulty": "简单",
    "matchRate": 85,
    "cuisine": "中餐",
    "taste": "咸鲜"
  }
]

注意事项：
- matchRate 表示食材利用率百分比（用户已有食材占总食材的比例）
- cuisine 表示菜品所属菜系（中餐/西餐/日料/韩料/东南亚等）
- taste 表示菜品主要口味（清淡/微辣/麻辣/酸甜/甜味/咸味/酸味/咸鲜/浓郁等）
- 所有食材名称必须与输入列表中的名称完全一致
- 不要返回任何解释性文字，只返回JSON数组`;
}

/**
 * 验证 AI 返回的食谱数据格式
 * @param {*} data - AI 返回的数据
 * @returns {Object} {valid: boolean, data: Array, error: string}
 */
export function validateRecipeData(data) {
  try {
    // 如果是字符串，尝试解析
    let parsed = data;
    if (typeof data === "string") {
      // 尝试去除可能的 markdown 代码块标记
      const cleaned = data
        .replace(/^```json\s*/i, "")
        .replace(/```\s*$/i, "")
        .trim();
      parsed = JSON.parse(cleaned);
    }

    // 验证是否为数组
    if (!Array.isArray(parsed)) {
      return {
        valid: false,
        data: null,
        error: "返回数据必须是JSON数组",
      };
    }

    // 验证每道菜谱的必需字段
    const requiredFields = [
      "name",
      "tags",
      "ingredients",
      "steps",
      "time",
      "difficulty",
    ];

    // 可选字段的默认值
    const defaultValues = {
      cuisine: "中餐",
      taste: "咸鲜",
    };
    const validRecipes = [];

    for (let i = 0; i < parsed.length; i++) {
      const recipe = parsed[i];
      const missingFields = requiredFields.filter(
        (field) => !(field in recipe),
      );

      if (missingFields.length > 0) {
        console.warn(`菜谱 ${i + 1} 缺少字段:`, missingFields);
        continue;
      }

      // 验证 ingredients 是否为数组
      if (!Array.isArray(recipe.ingredients)) {
        console.warn(`菜谱 ${i + 1} 的 ingredients 不是数组`);
        continue;
      }

      // 验证 steps 是否为数组
      if (!Array.isArray(recipe.steps)) {
        console.warn(`菜谱 ${i + 1} 的 steps 不是数组`);
        continue;
      }

      // 确保 matchRate 存在
      if (!recipe.matchRate) {
        const haveCount = recipe.ingredients.filter(
          (i) => i.status === "have",
        ).length;
        recipe.matchRate = Math.round(
          (haveCount / recipe.ingredients.length) * 100,
        );
      }

      // 设置可选字段的默认值
      if (!recipe.cuisine) recipe.cuisine = defaultValues.cuisine;
      if (!recipe.taste) recipe.taste = defaultValues.taste;

      validRecipes.push(recipe);
    }

    if (validRecipes.length === 0) {
      return {
        valid: false,
        data: null,
        error: "没有有效的菜谱数据",
      };
    }

    return {
      valid: true,
      data: validRecipes,
      error: null,
    };
  } catch (err) {
    return {
      valid: false,
      data: null,
      error: `数据解析失败: ${err.message}`,
    };
  }
}

/**
 * 增强食谱数据，添加额外字段用于前端展示
 * @param {Array} recipes - 原始食谱数据
 * @param {Array} availableIngredients - 用户拥有的食材列表
 * @returns {Array} 增强后的食谱数据
 */
export function enhanceRecipes(recipes, availableIngredients) {
  const availableNames = availableIngredients.map((i) => i.name);

  return recipes
    .map((recipe) => {
      // 计算使用的食材
      const usedIngredients = recipe.ingredients
        .filter((i) => i.status === "have" && availableNames.includes(i.name))
        .map((i) => i.name);

      // 计算匹配分数
      const haveCount = recipe.ingredients.filter(
        (i) => i.status === "have",
      ).length;
      const totalCount = recipe.ingredients.length;
      const matchScore =
        recipe.matchRate || Math.round((haveCount / totalCount) * 100);

      // 计算缺失的重要食材数量
      const missingImportant = recipe.ingredients.filter(
        (i) =>
          i.status === "buy" &&
          ![
            "盐",
            "糖",
            "生抽",
            "老抽",
            "料酒",
            "葱",
            "姜",
            "蒜",
            "食用油",
            "醋",
            "胡椒粉",
            "淀粉",
          ].includes(i.name),
      ).length;

      return {
        ...recipe,
        usedIngredients,
        matchScore,
        missingImportant,
        // 添加一个综合评分用于排序
        // 匹配度越高越好，缺失的重要食材越少越好
        compositeScore: matchScore - missingImportant * 10,
      };
    })
    .sort((a, b) => b.compositeScore - a.compositeScore);
}
