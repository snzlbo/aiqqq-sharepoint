import type {
    IdeaGroupType,
    IdeaThemeType,
    IdeaType,
} from '../types/idea.types.ts'
import { clipboardText } from '@store/store.ts'
import generateIcon from '@assets/images/genrate.webp'
import BookmarkShape from '@components/shapes/BookmarkShape.tsx'
import Btn from 'package/mock-components/Btn.tsx'
import DownloadShape from 'package/mock-components/shapes/DownloadShape.tsx'
import CrossShape from 'package/mock-components/shapes/CrossShape.tsx'
import React, { useEffect, useState, useRef } from 'react'
import LoadingDotShape from '@components/shapes/LoadingDotsShape.tsx'
import CopyShape from 'package/mock-components/shapes/CopyShape.tsx'
import { addPin, deletePin } from '@backend/database/pin.ts'
import PptxGenJS from "pptxgenjs";
import { SITE_URL } from 'astro:env/client'
import { useTranslation } from 'react-i18next'

interface IdeaDetailProps {
    theme: IdeaThemeType
    group: IdeaGroupType
    idea: IdeaType
    ideaDetailGroupClose: () => void
    onGenerateImage: (
        idea: IdeaType,
        setIsShowImageAnimating: (isShowImageAnimating: boolean) => void
    ) => void
    onShowImage: (idea: IdeaType) => void
    isShowAnimatingDefault: boolean
    setIsPromptCopyModalOpened: (isPromptCopyModalOpened: boolean) => void
}

const IdeaDetail = ({
    theme,
    group,
    idea,
    ideaDetailGroupClose,
    onGenerateImage,
    onShowImage,
    isShowAnimatingDefault = false,
    setIsPromptCopyModalOpened
}: IdeaDetailProps) => {
    const { t } = useTranslation()
    const [isShowImageAnimating, setIsShowImageAnimating] = useState(false)
    const groupRefs = useRef<Record<number, any>>({});

    useEffect(() => {
        setIsShowImageAnimating(isShowAnimatingDefault)
    }, [isShowAnimatingDefault])

    useEffect(() => {
        // copyToClipBoard のテスト用
        idea.idea_prompt = 'ダミーアイデアプロンプト'
        idea.image_prompt = 'ダミー画像プロンプト'
    }, [])

    async function handleGenerate(event: any) {
        event.stopPropagation()
        setIsShowImageAnimating(true)
        onGenerateImage(idea, setIsShowImageAnimating)
    }

    async function toggleBookMark(event: React.MouseEvent<HTMLButtonElement>) {
        if (idea.onUpdate) {
          if (!idea.pinned) {
              await addPin(idea.id);
          } else {
              await deletePin({"banner_id": idea.id})
          }
          idea.onUpdate(idea.id, !idea.pinned, idea.s3_url)
        }
    }

    const copyToClipBoard = (prompt: string) => {
        if (!navigator.clipboard) return
        navigator.clipboard.writeText(prompt).then(() => console.log(prompt))
    }

    const blobToBase64 = (blob: Blob): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === "string") {
            resolve(reader.result);
          } else {
            reject("Failed to convert blob to base64.");
          }
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    };

    const fetchImageAsBase64 = async (url: any): Promise<string> => {
      const response = await fetch(url);
      const blob = await response.blob();
      return await blobToBase64(blob);
    };

    const getCurrentDateYYMMDD = (): string => {
      const now = new Date();
      const year = now.getFullYear() % 100; 
      const month = now.getMonth() + 1;
      const day = now.getDate();

      const yearStr = year.toString().padStart(2, '0');
      const monthStr = month.toString().padStart(2, '0');
      const dayStr = day.toString().padStart(2, '0');

      return `${yearStr}${monthStr}${dayStr}`;
    };

    const generatePpt = async (
      themes: any,
      filteredIdeas: (IdeaType & {
        theme: string;
        bookmarked?: boolean;
        image?: string;
        image_file?: Blob;
        keywords: string[];
      })[]
    ) => {
      const pptx = new PptxGenJS();
      pptx.author = "AIQQQ Flash";
      pptx.company = "Dentsu Data Artist Mongol";
      pptx.theme = { bodyFontFace: "Arial Light" };

      const SLIDE_WIDTH = 10;
      const SLIDE_HEIGHT = 7.5;
      const MARGIN = 0.2;

      for (const theme of themes) {
        const ideas = filteredIdeas.filter((i) => i.theme === theme.name);
        if (ideas.length === 0) continue;

        const groupKeywords = [
          ...new Set(theme.groups.flatMap((g: any) => g.keywords))
        ].filter(Boolean);

        for (const idea of ideas) {
          const slide = pptx.addSlide();
          slide.background = { fill: "FFFFFF" };
          slide.slideNumber = {
            x: 0.25,
            y: "90%",
            fontFace: "Arial",
            fontSize: 10,
            color: "666666"
          };

          const textSectionWidth = SLIDE_WIDTH / 2 - MARGIN;
          const textSectionX = MARGIN;
          const textSectionY = MARGIN;

          slide.addText(`テーマ: ${theme.name}`, {
            x: textSectionX,
            y: textSectionY,
            w: textSectionWidth,
            h: 0.4,
            fontFace: "Arial",
            fontSize: 12,
            color: "000000",
            bold: false,
            align: "left"
          });

          slide.addText(`追加キーワード：${groupKeywords.join("，")}`, {
            x: textSectionX,
            y: textSectionY + 0.35,
            w: textSectionWidth - MARGIN,
            h: 0.4,
            fontFace: "Arial",
            fontSize: 10,
            color: "666666",
            bold: false,
            align: "left"
          });

          const title = "フューチャーインタラクション"
          let descriptionY = 2.5
          if (title?.length >= 11) {
            descriptionY = 2.65
          }
          if (title?.length >= 21) {
            descriptionY = 2.9
          }

          slide.addText(title || "タイトル未定", {
            x: textSectionX,
            y: textSectionY + 1.75,
            w: textSectionWidth,
            h: 0.8,
            fontFace: "Arial",
            fontSize: 32,
            color: "000000",
            bold: true,
            align: "left"
          });

          slide.addText(idea.description || "説明なし", {
            x: textSectionX,
            y: textSectionY + descriptionY,
            w: textSectionWidth,
            h: 2,
            fontFace: "Arial",
            fontSize: 14,
            color: "000000",
            bold: false,
            align: "left",
            valign: "top"
          });

          const imageSectionWidth = SLIDE_WIDTH / 2 - MARGIN * 2;
          const imageSectionHeight = SLIDE_HEIGHT / 1.45 - MARGIN;
          const imageSectionX = SLIDE_WIDTH / 2 + MARGIN / 2;
          const imageSectionY = MARGIN;

          if (idea.image_file instanceof Blob) {
            const base64Image = await blobToBase64(idea.image_file);
            slide.addImage({
              data: base64Image,
              x: imageSectionX,
              y: imageSectionY + MARGIN / 2,
              w: imageSectionWidth,
              h: imageSectionHeight
            });
          } else {
            slide.addShape(pptx.ShapeType.rect, {
              x: imageSectionX,
              y: imageSectionY + MARGIN / 2,
              w: imageSectionWidth,
              h: imageSectionHeight,
              fill: { color: "F2F2F2" }
            });

            const logoW = 1.5;
            const logoH = 0.35;

            const centerX = imageSectionX + (imageSectionWidth - logoW) / 2;
            const centerY = imageSectionY + (imageSectionHeight - logoH) / 2;

            const logoBase64 = await fetchImageAsBase64(`${SITE_URL}/flash_logo.svg`);

            slide.addImage({
              data: logoBase64,
              x: centerX,
              y: centerY,
              w: logoW,
              h: logoH
            });
          }
        }
      }
      const currentDate = getCurrentDateYYMMDD()
      pptx.writeFile({ fileName: `${currentDate}_テーマ「${theme.name}」_${idea.title}.pptx` });
    };

    const downloadPpt = () => {
      const themes = [
        {
          name: theme.name,
          groups: [{ keywords: group.keywords }]
        }
      ];

      const filteredIdeas = [idea].map((ideaN) => {
        const imageBlob =
          ideaN.image_file instanceof Blob ? ideaN.image_file : undefined;
        return {
          ...ideaN,
          theme: theme.name,
          bookmarked: ideaN.pinned,
          image: imageBlob ? URL.createObjectURL(imageBlob) : undefined,
          image_file: imageBlob,
          keywords:  group.keywords 
        };
      });

      generatePpt(themes, filteredIdeas);
    };

    return (
        <div className={`IdeaDetail`} ref={(el) => {
              if (el) groupRefs.current[group.id] = el;
            }}>
            <div className="head">
                <dl className="term">
                    <dt className="label">{t('idea.theme.label')}:</dt>
                    <dd>{theme.name}</dd>
                </dl>
                <dl className="term">
                    <dt className="label">{t('idea.group.keyword')}:</dt>
                    <dd>
                        {group.keywords.length !== 0
                            ? group.keywords.join(', ')
                            : t('idea.group.none')}
                    </dd>
                </dl>
            </div>
            <div className="layout">
                <div className="image">
                    {idea.s3_url ? (
                        <div className="thumbnail">
                            <img
                                loading="lazy"
                                src={idea.s3_url}
                                alt={idea.image_prompt}
                                width={100}
                                height={100}
                            />
                        </div>
                    ) : (
                        <div
                            className={`generate ${isShowImageAnimating && 'generate--generating'}`}
                            onAnimationEnd={() => onShowImage(idea)}
                        >
                            <div className="spacer">
                                <button
                                    className={`btn ${isShowImageAnimating && 'btn--generating'}`}
                                    onClick={handleGenerate}
                                >
                                    <span className="icon">
                                        <img
                                            loading="lazy"
                                            src={generateIcon.src}
                                            width={36}
                                            height={36}
                                        />
                                    </span>
                                    <span className="text">
                                        {t('idea.idea.generateImage')}
                                    </span>
                                    <span className="dot">
                                        <LoadingDotShape />
                                    </span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
                <div className="detail">
                    <div className="grid gap-4">
                        <div className="bookmark">
                            <button
                                className={`icon ${idea.pinned ? 'icon--bookmarked' : ''}`}
                                onClick={toggleBookMark}
                            >
                                <BookmarkShape />
                            </button>
                        </div>
                        <div className="text-2xl">{idea.title}</div>
                        <div>{idea.description}</div>
                    </div>
                    <div className="copy">
                        <div className="text-xs">
                            {t('idea.idea.copyPrompt')}
                        </div>
                        <div className="prompts">
                            <Btn
                                label={t('idea.idea.idea')}
                                color="transparent"
                                border="gray"
                                icon={<CopyShape />}
                                onClick={() => {
                                    clipboardText.set(
                                        `ダミー。${idea.title}のアイデアプロンプト`
                                    )
                                    setIsPromptCopyModalOpened(true)
                                }}
                            />
                            <Btn
                                label={t('idea.idea.image')}
                                color="transparent"
                                border="gray"
                                icon={<CopyShape />}
                                onClick={() => {
                                    clipboardText.set(
                                        `ダミー。${idea.title}の画像プロンプト`
                                    )
                                    setIsPromptCopyModalOpened(true)
                                }}
                            />
                        </div>
                    </div>
                </div>
                <div className="control">
                    <Btn
                        label={t('idea.idea.exportPPT')}
                        color="primary"
                        icon={<DownloadShape />}
                        onClick={downloadPpt}
                    />
                </div>
            </div>
            <button className="close IconBtn" onClick={ideaDetailGroupClose}>
                <CrossShape />
            </button>
        </div>
    )
}

export default IdeaDetail