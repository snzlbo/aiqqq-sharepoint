import { addDataWithFK, openDB } from "./base.ts";
import type {
  PromptTemplate,
  CreatePromptTemplateDto,
  UpdatePromptTemplateDto,
} from "../types/types.ts";

export const addPromptTemplate = async (data: CreatePromptTemplateDto) => {
  try {
    const promptData = {
      ...data,
      created_date: new Date().toLocaleString(),
    };

    const promptId = await addDataWithFK("PromptTemplate", promptData);
    console.log("PromptTemplate added with ID:", promptId);
    return promptId;
  } catch (error) {
    console.error("Error adding prompt template:", error);
  }
};

export const getLastPromptTemplate =
  async (): Promise<PromptTemplate | null> => {
    try {
      const db = await openDB();
      const tx = db.transaction("PromptTemplate", "readonly");
      const store = tx.objectStore("PromptTemplate");
      const index = store.index("created_date");
      const request = index.openCursor(null, "prev");

      return new Promise((resolve, reject) => {
        request.onsuccess = () => {
          const cursor = request.result;
          if (cursor) {
            const lastTemplate = cursor.value;
            resolve({
              ...lastTemplate,
              updated_date:
                lastTemplate.updated_date || lastTemplate.created_date,
            });
          } else {
            resolve(null);
          }
        };
        request.onerror = () => {
          console.error("Error in getLastPromptTemplate:", request.error);
          reject(request.error);
        };
      });
    } catch (error) {
      console.error("Error in getLastPromptTemplate:", error);
      throw error;
    }
  };

export const updatePromptTemplate = async (
  id: number,
  data: UpdatePromptTemplateDto
): Promise<boolean> => {
  try {
    const db = await openDB();
    const tx = db.transaction("PromptTemplate", "readwrite");
    const store = tx.objectStore("PromptTemplate");
    const getRequest = store.get(id);

    return new Promise((resolve, reject) => {
      getRequest.onsuccess = () => {
        const existingData = getRequest.result;
        if (!existingData) {
          reject(new Error("Template not found"));
          return;
        }

        const updatedData = {
          ...existingData,
          ...data,
          created_date: existingData.created_date,
        };

        const updateRequest = store.put(updatedData);
        updateRequest.onsuccess = () => resolve(true);
        updateRequest.onerror = () => reject(updateRequest.error);
      };
      getRequest.onerror = () => reject(getRequest.error);
    });
  } catch (error) {
    console.error("Error in updatePromptTemplate:", error);
    return false;
  }
};

let theme = "${theme}";
let keyword1 = "${keyword1}";
let keyword2 = "${keyword2}";
let keyword3 = "${keyword3}";
export const test_data = {
  idea_prompt: `あなたは経験豊富なクリエイティブディレクターです。次の{## ステップ}に沿ってアイデアを5つ生成してください。

## ステップ
1. \${theme}に対して、ありがちなアイデアを作成してください。
2. 上記のアイデアに背景にある思い込みや常識を疑い、逆転や無視をすることで意外性のあるアイデアを作成してください。
3. \${keyword1}、\${keyword2}、\${keyword3}をヒントにして、アイデアの実現性、利用者の満足度を高めてください。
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
- \${theme}と\${keyword1}と\${keyword2}と\${keyword3} のキーワードをそのまま使わないでください。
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
未来, 歴史, 時間, 五感, 時空, 過去, 感情, 感動, 自然, 季節, 健康, アート, 感覚, 体験, 国境, 世界, 時代, 環境, 革新, 革命, 次元, エコ`,

  image_prompt:
    "というビジュアルを作成してください。自然光で撮影された対象物を配置してください。対象物は限られたカラーパレットを基調とした、シンプルで無駄のないデザインです。構図はシンプルでミニマルにし、対象物の特徴を引き出すようにしてください。",

  idea_model: "gpt-4-turbo-preview",
  image_model: "dall-e-3",
  language: "English",
};
