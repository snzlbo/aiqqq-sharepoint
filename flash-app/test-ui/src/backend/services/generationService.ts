import { generateImage } from "../utils/imageApi.ts";
import { getChatAnswer } from "../utils/chatApi.ts";
import {
  insertGeneration,
  getGenerationById,
  updateGeneration
} from "../database/generation.ts";
import {
  getBannerById,
  insertBanner,
  updateBanner
} from "../database/banner.ts";
import type { CreateGenerationDto } from "../types/types.ts";

interface GenerationOptions {
  theme: string;
  keywords: string[];
}
const image_model = "dall-e-3";
const chat_model = "gpt-4-turbo-preview";
const getIdeaPrompt = (theme: string, keywords: string[]) => {
  const [keyword1, keyword2, keyword3] = keywords;
  return `あなたは経験豊富なクリエイティブディレクターです。次の{## ステップ}に沿ってアイデアを5つ生成してください。

## ステップ
1. ${theme}に対して、ありがちなアイデアを作成してください。
2. 上記のアイデアに背景にある思い込みや常識を疑い、逆転や無視をすることで意外性のあるアイデアを作成してください。
3. ${keyword1}、${keyword2}、${keyword3}をヒントにして、アイデアの実現性、利用者の満足度を高めてください。
4. {# 共通条件}を参考にして、ブラッシュアップしてください。

## 文字数
{タグライン}：14文字以内
{アイデア概要}：50文字以上77文字以内

## 共通条件
- シンプルで覚えやすい
- 熱烈なファンが生まれそう
- 意外性があるが、納得感もある

## 形式
出力の際には、下記の出力形式に従ってください。

- 出力は全て日本語です。
- {## 形式}の出力後、最後にJSONフォーマットを出力してください。各案は配列"ideas"として格納し、それぞれ"name"には{タグライン}、"description"には{アイデア概要}、"score"には最終的な点数を最大値10として、挿入してください。"imagePrompt"には{画像生成プロンプト}を挿入してください。
- 会社名や商品名は入れないでください。
- ${theme}と${keyword1}と${keyword2}と${keyword3}のキーワードをそのまま使わないでください。
- {## 禁止ワード}は入れないでください。
- {## 文章例}の表現方法を参考にしてください。

{タグライン}：{## タグラインの書き方}の表現方法を参考にしてコンセプトを記載。生成した他のアイデアと同じ表現方法は使用しないでください。
{アイデア概要}：顧客にとっての意義、感情価値を含んだ独自の提供価値を具体的にわかりやすく記載。
{画像生成プロンプト}：{アイデア概要}を元に、対象物の具体的な外観を100文字程で詳細に説明。

## タグラインの書き方
- 意外な手段(〜を〜で):例、食事を10秒で
- 前提のくつがえし(〜なのに〜):例、ロケットなのに再利用
- 過剰化(〜すぎる〜):例、未来すぎる寿司屋
- 意外なものの付加(〜付き〜):例、シャワー付き便器
- 不可能の実現(〜できる〜):例、寝たきりでも働けるカフェ
- ターゲットの先鋭化(〜専用〜):例、義理専用チョコ
- マイナスをプラスに(〜を〜に):例、CO2を資源に
- 定義をアップデート(〜から〜へ):例、自動車会社をモビリティ会社へ
- 代替(〜ではなく〜へ):例、肉ではなく大豆
- 希少性(〜唯一の〜):例、吸引力が変わらない唯一の掃除機

## 禁止ワード
未来, 歴史, 時間, 五感, 時空, 過去, 感情, 感動, 自然, 季節, 健康, アート, 感覚, 体験, 国境, 世界, 時代, 環境, 革新, 革命, 次元, エコ`;
};

const getImagePromptTemplate = () => {
  return `Photorealistic, high quality, 8k uhd, detailed, advertising banner style --ar 16:9`;
};

export const generateBanners = async ({
  theme,
  keywords
}: GenerationOptions) => {
  try {
    if (keywords.length < 3) {
      throw new Error("At least 3 keywords are required");
    }

    const idea_prompt = getIdeaPrompt(theme, keywords);
    const image_prompt_template = getImagePromptTemplate();

    // Step 1: Create generation
    const generationData: CreateGenerationDto = {
      theme,
      keywords,
      idea_prompt,
      error_message: "",
      created_date: new Date().toISOString()
    };

    const genId = await insertGeneration(generationData);

    // Step 2: Generate ideas
    const chatResponse = await getChatAnswer(idea_prompt, chat_model);
    console.log("idea prompt from sek :", idea_prompt);
    const parsedResponse = JSON.parse(chatResponse);
    const ideas = parsedResponse.ideas;

    // Step 3: Generate images
    const banners = await Promise.all(
      ideas.map(async (idea: any) => {
        try {
          const fullImagePrompt =
            `${image_prompt_template} ${idea.imagePrompt}`.trim();

          const bannerData = {
            generation_id: genId,
            name: idea.name || "No Banner provided",
            description: idea.description || "No description provided",
            idea_prompt: idea_prompt,
            image_prompt: fullImagePrompt,
            score: idea.score?.toString() || "No score provided",

            created_date: new Date().toISOString(),
            updated_date: new Date().toISOString()
          };

          const bannerId = await insertBanner(bannerData);
          return { ...bannerData, id: bannerId };
        } catch (error) {
          console.error("Error processing idea:", error);
          return null;
        }
      })
    );

    return {
      generationId: genId,
      banners: banners.filter(Boolean)
    };
  } catch (error) {
    console.error("Generation failed:", error);
    throw error;
  }
};

export const generateSameBanners = async (generationId: number) => {
  try {
    const generation = await getGenerationById(generationId);

    if (!generation) {
      throw new Error("Generation not found");
    }

    // Create a new generation
    const newGenerationData: CreateGenerationDto = {
      theme: generation.theme,
      keywords: generation.keywords,
      idea_prompt: generation.idea_prompt,
      error_message: "",
      created_date: new Date().toISOString()
    };
    console.log("generation data", generation);
    const updated_generation = await updateGeneration(
      generationId,
      newGenerationData
    );
    console.log("updated generation data :", updated_generation);

    // Generate new ideas
    console.log("taken idea prompt from db :", generation.idea_prompt);

    if (!generation.idea_prompt) {
      throw new Error(
        "Generation idea prompt not found!!! you cant generate same ideas without prompt"
      );
    }
    const chatResponse = await getChatAnswer(
      generation.idea_prompt,
      chat_model
    );
    console.log("chat response", chatResponse);
    const parsedResponse = JSON.parse(chatResponse);
    const ideas = parsedResponse.ideas;

    const image_prompt_template = getImagePromptTemplate();

    // Generate new images and banners
    const banners = await Promise.all(
      ideas.map(async (idea: any) => {
        try {
          const fullImagePrompt =
            `${image_prompt_template} ${idea.imagePrompt}`.trim();
          const bannerData = {
            generation_id: generationId,
            name: idea.name || "No Banner provided",
            description: idea.description || "No description provided",
            idea_prompt: generation.idea_prompt,
            image_prompt: fullImagePrompt,
            score: idea.score?.toString() || "No score provided",

            created_date: new Date().toISOString(),
            updated_date: new Date().toISOString()
          };

          const bannerId = await insertBanner(bannerData);
          return { ...bannerData, id: bannerId };
        } catch (error) {
          console.error("Error processing idea:", error);
          return null;
        }
      })
    );

    return {
      generationId: generationId,
      banners: banners.filter(Boolean)
    };
  } catch (error) {
    console.error("Generate same banners failed:", error);
    throw error;
  }
};
export const generateImageBanner = async (bannerId: number) => {
  const banner = await getBannerById(bannerId);
  if (!banner) {
    throw new Error("Banner not found");
  }
  console.log(bannerId);
  console.log("banner found:", banner);
  const image_prompt = banner.image_prompt;
  console.log("image prompt:", image_prompt);
  const imageBlob = await generateImage(image_prompt, image_model);
  console.log("image blob:", imageBlob);
  const update_banner_data = {
    image_file: imageBlob
  };

  const updated_data = await updateBanner(bannerId, update_banner_data);
  console.log("updated banner data:", updated_data);
};
