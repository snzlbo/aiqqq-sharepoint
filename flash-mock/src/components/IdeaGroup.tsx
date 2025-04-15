import {
  useEffect,
  useRef,
  useState,
  useMemo,
  forwardRef,
  useImperativeHandle
} from "react";

import { Flipper, Flipped } from "react-flip-toolkit";
import { filterStatus } from "@store/store.ts";
import { useStore } from "@nanostores/react";
import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
gsap.registerPlugin(ScrollToPlugin);
import { type IdeaGroupType, type IdeaType } from "../types/idea.types.ts";
import Btn from "package/mock-components/Btn";
import Idea from "@components/Idea";
import IdeaSkeleton from "@components/IdeaSkeleton";
import PptxGenJS from "pptxgenjs";
import logo from "@assets/images/flashlogo.svg?url";

const IdeaGroup = forwardRef(
  (
    {
      keywords,
      isNew,
      ideas,
      setInput = (keyword: string[]) => {},
      themeName = ""
    }: IdeaGroupType,
    ref
  ) => {
    const IdeaGroupRef = useRef<HTMLDivElement>(null);
    const [ideaArray, setIdeaArray] = useState<IdeaType[]>(ideas);
    const [start, setStart] = useState(isNew);
    const isFilterState = useStore(filterStatus);

    useImperativeHandle(ref, () => ({
      downloadPpt: downloadPpt
    }));

    const filteredItems = useMemo(() => {
      switch (isFilterState) {
        case "bookmark":
          return ideaArray.filter((idea) => idea.pinned);
        case "url":
          return ideaArray.filter((idea) => idea.s3_url.trim() !== "");
        case "none":
        default:
          return ideaArray;
      }
    }, [ideaArray, isFilterState]);

    function handleSetInput() {
      setInput(keywords);
    }

    function sortIdeas(id: number, pinned: boolean, s3_url: string) {
      setIdeaArray((prevItems: IdeaType[]) => {
        // 更新対象のアイテムに対して新しい hierarchy を計算
        // hierarchy:0 ... s3_urlが空ではなくpinnedがtrue（最優先）
        // hierarchy:1 ... s3_urlが空ではなくpinnedがfalse
        // hierarchy:2 ... s3_urlが空でpinnedがtrue
        // hierarchy:3 ... s3_urlが空でpinnedがfalse
        const newHierarchy =
          s3_url.trim() !== "" ? (pinned ? 0 : 1) : pinned ? 2 : 3;

        // 更新対象以外のアイテムはそのまま返す
        const updatedItems = prevItems.map((idea: IdeaType) => {
          if (idea.id === id) {
            let newOrder = idea.order; // 現在のorderを初期値とする

            // ヒエラルキーが変更されている場合
            if (idea.hierarchy !== newHierarchy) {
              if (newHierarchy > idea.hierarchy) {
                // 降格の場合（ヒエラルキー値が大きくなる場合）
                // 降格先グループ内の最小の order を取得し、それより前に配置する
                const minOrder = prevItems
                  .filter((item) => {
                    const currentHierarchy =
                      item.s3_url.trim() !== ""
                        ? item.pinned
                          ? 0
                          : 1
                        : item.pinned
                          ? 2
                          : 3;
                    return item.id !== id && currentHierarchy === newHierarchy;
                  })
                  .reduce(
                    (acc, item) => Math.min(acc, item.order ?? Infinity),
                    Infinity
                  );
                newOrder = minOrder === Infinity ? 0 : minOrder - 1;
              } else if (newHierarchy < idea.hierarchy) {
                // 昇格の場合（ヒエラルキー値が小さくなる場合）
                // 昇格先グループ内の最大の order を取得し、その末尾に配置する
                const maxOrder = prevItems
                  .filter((item) => {
                    const currentHierarchy =
                      item.s3_url.trim() !== ""
                        ? item.pinned
                          ? 0
                          : 1
                        : item.pinned
                          ? 2
                          : 3;
                    return item.id !== id && currentHierarchy === newHierarchy;
                  })
                  .reduce(
                    (acc, item) => Math.max(acc, item.order ?? -Infinity),
                    -Infinity
                  );
                newOrder = maxOrder === -Infinity ? 0 : maxOrder + 1;
              }
            }
            return {
              ...idea,
              pinned: pinned,
              s3_url: s3_url,
              loaded: true,
              hierarchy: newHierarchy,
              order: newOrder
            };
          } else {
            return {
              ...idea,
              loaded: true
            };
          }
        });

        updatedItems.sort((a, b) => {
          if (a.hierarchy !== b.hierarchy) return a.hierarchy - b.hierarchy;
          if ((a.order ?? 0) !== (b.order ?? 0))
            return (a.order ?? 0) - (b.order ?? 0);
          return a.id - b.id;
        });

        return updatedItems;
      });
    }

    // flipKey をリストの順序や状態に依存する値にすることで、順序変更時にアニメーションが発生する
    const flipKey = ideaArray
      .map(
        (idea) =>
          `idea_${idea.id}_${idea.hierarchy ? idea.hierarchy.toString() : "0"}_${idea.pinned}`
      )
      .join(",");

    //新規作成時、生成が終わるまでスケルトンスクリーンを表示する。
    useEffect(() => {
      //仮想のロード時間
      setTimeout(() => {
        setStart(false);
      }, 3000);
    }, []);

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
      pptx.author = "Sergelen Sukh-Ochir";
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

          slide.addText(idea.title || "タイトル未定", {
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
            y: textSectionY + 2.5,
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
            const logoH = 0.5;

            const centerX = imageSectionX + (imageSectionWidth - logoW) / 2;
            const centerY = imageSectionY + (imageSectionHeight - logoH) / 2;

            const logoBase64 = await fetchImageAsBase64(logo);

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

      pptx.writeFile({ fileName: "PPT.pptx" });
    };

    const downloadPpt = () => {
      const themes = [
        {
          name: themeName,
          groups: [{ keywords }]
        }
      ];

      const filteredIdeas = filteredItems.map((idea) => {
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
              {keywords.length === 0 && <li className="none">なし</li>}
              {keywords.map((keyword, index) => (
                <li key={index}>{keyword}</li>
              ))}
            </ul>
            <div data-ignore-click-outside>
              <Btn
                size="sm-icon"
                label="この条件を入力"
                onClick={handleSetInput}
                color="transparent"
              />
            </div>
          </div>
        </div>
        {!start && (
          <Flipper className="ideas" flipKey={flipKey}>
            {filteredItems.map((idea) => (
              <Flipped key={idea.id} flipId={idea.id}>
                <Idea {...idea} onUpdate={sortIdeas} />
              </Flipped>
            ))}
            {filteredItems.length === 0 && (
              <div className="ideas empty">
                <IdeaSkeleton type="empty" />
                <div className="message">該当するアイディアがありません。</div>
              </div>
            )}
          </Flipper>
        )}
        {start && (
          <div className="ideas">
            {Array.from({ length: 5 }).map((_, index) => (
              <IdeaSkeleton key={index} type="generating" />
            ))}
          </div>
        )}
      </div>
    );
  }
);

export default IdeaGroup;
