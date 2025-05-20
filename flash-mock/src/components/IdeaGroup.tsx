import {
  useEffect,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle
} from "react";

import { Flipper, Flipped } from "react-flip-toolkit";
import {
    ideaDetailGroupOpened,
    ideaDetailGroupClosing,
    filterStatus,
} from "@store/store.ts";
import { useStore } from "@nanostores/react";
import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
gsap.registerPlugin(ScrollToPlugin);
import { type IdeaGroupType, type IdeaType } from "../types/idea.types.ts";
import Btn from "package/mock-components/Btn";
import Idea from "@components/Idea";
import IdeaSkeleton from "@components/IdeaSkeleton";
import PptxGenJS from "pptxgenjs";
import { SITE_URL } from "astro:env/client";
import { useTranslation } from 'react-i18next'
import { useSortIdeas } from '@hooks/useSortIdeas.ts'

const IdeaGroup = forwardRef(
  (
    {
      id,
      keywords,
      isNew,
      ideas,
      setInput = (keyword: string[]) => {},
      updateIdeas = () => {},
      theme_id = 0,
      themeName = ""
    }: IdeaGroupType,
    ref
  ) => {
    const { t } = useTranslation()
    const IdeaGroupRef = useRef<HTMLDivElement>(null);
    const [ideaArray, setIdeaArray] = useState<IdeaType[]>(ideas);
    const [start, setStart] = useState(isNew);
    
    useImperativeHandle(ref, () => ({
      downloadPpt: downloadPpt
    }));
    
    const isFilterState = useStore(filterStatus);
    const isIdeaDetailGroupOpened = useStore(ideaDetailGroupOpened)
    const isIdeaDetailGroupClosing = useStore(ideaDetailGroupClosing)

    useEffect(() => {
        // IdeaDetailGroup が開いていない状態で ideas が更新されたとき、ideas を ideaArrayにセットし直す
        if (!isIdeaDetailGroupOpened) {
            setIdeaArray(ideas)
        }
    }, [ideas])

    useEffect(() => {
        // IdeaDetailGroupを閉じたときに ideas を ideaArrayにセットし直す
        if (isIdeaDetailGroupClosing) {
            setIdeaArray(ideas)
            ideaDetailGroupClosing.set(false)
        }
    }, [isIdeaDetailGroupClosing])


    function handleSetInput() {
        setInput(keywords)

    }

    function sortIdeas(idea_id: number, pinned: boolean, s3_url: string) {
        let sortedIdeas = useSortIdeas(ideaArray, idea_id, pinned, s3_url)
        switch (isFilterState) {
          case 'bookmark':
            sortedIdeas = sortedIdeas.filter((idea) => idea.pinned);
            break
          case 'url':
            sortedIdeas = sortedIdeas.filter((idea) => idea.s3_url.trim() !== '');
            break
        }
        setIdeaArray(sortedIdeas)
        updateIdeas(id, sortedIdeas)
    }

    function startGenerate(idea_id: number, is_generating: boolean) {
        // idea_id で指定したアイデアの is_generating を切り替える
        const updateIdea = ideaArray.map((idea) =>
            idea.id === idea_id
                ? { ...idea, is_generating: is_generating }
                : idea
        )
        updateIdeas(id, updateIdea)
    }

    // flipKey をリストの順序や状態に依存する値にすることで、順序変更時にアニメーションが発生する
    const flipKey = ideaArray
      .map(
        (idea) =>
          `idea_${idea.id}_${idea.hierarchy ? idea.hierarchy.toString() : "0"}_${idea.pinned}`
      )
      .join(",");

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
      pptx.company = "Dentsu Data Artist Mongolia";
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

          const title = idea.title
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
      pptx.writeFile({ fileName: `${currentDate}_テーマ「${themeName}」.pptx` });
    };

    const downloadPpt = () => {
      const themes = [
        {
          name: themeName,
          groups: [{ keywords }]
        }
      ];

      const filteredIdeas = ideaArray.map((idea) => {
        const imageBlob =
          idea.image_file instanceof Blob ? idea.image_file : undefined;
        return {
          ...idea,
          theme: themeName,
          bookmarked: idea.pinned,
          image: imageBlob ? URL.createObjectURL(imageBlob) : undefined,
          image_file: imageBlob,
          keywords
        };
      });

      generatePpt(themes, filteredIdeas);
    };

    return (
        <div className="IdeaGroup" ref={IdeaGroupRef}>
            <div className="control">
                <div className="keywords">
                    <ul className="list">
                        {keywords.length === 0 && (
                            <li className="none">{t('idea.group.none')}</li>
                        )}
                        {keywords.map((keyword, index) => (
                            <li key={index}>{keyword}</li>
                        ))}
                    </ul>
                    <div data-ignore-click-outside>
                        <Btn
                            size="sm-icon"
                            label={t('idea.group.useKeywords')}
                            onClick={handleSetInput}
                            color="transparent"
                        />
                    </div>
                </div>
            </div>
            {start && (
                <div className="ideas">
                    {ideaArray.map((idea, index) => idea.isNew && (<IdeaSkeleton type="generating" />))}
                </div>
            )}
            {!start && (
                <Flipper className="ideas" flipKey={flipKey}>
                    {ideaArray.map((idea) => (
                        <Flipped key={`${idea.generation_id}-${idea.id}-${idea.isNew}`} flipId={`${idea.generation_id}-${idea.id}-${idea.isNew}`}>
                            {idea.isNew ? (
                                <IdeaSkeleton type="generating" />
                            ) : (
                                <Idea
                                    {...idea}
                                    theme_id={theme_id}
                                    group_id={id}
                                    onUpdate={sortIdeas}
                                    onStartGenerate={startGenerate}
                                />
                            )}
                        </Flipped>
                    ))}
                    {ideaArray.length === 0 && (
                        <div className="ideas empty">
                            <IdeaSkeleton type="empty" />
                            <div className="message">
                                 {t('idea.group.noContent')}
                            </div>
                        </div>
                    )}
                </Flipper>
            )}
        </div>
    )
})

export default IdeaGroup;