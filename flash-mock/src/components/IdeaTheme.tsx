import { type IdeaGroupType, type IdeaThemeType } from "../types/idea.types.ts";
import { useState, useRef } from "react";
import {
  themeFieldFocused,
  themeInput,
  suggestKeywordsOpen,
  additionalKeywordsOpen,
  additionalKeywordsInput
} from "@store/store.ts";
import IdeaGroup from "@components/IdeaGroup";
import Btn from "package/mock-components/Btn.tsx";

const IdeaTheme = ({ id, name, groups, isNew }: IdeaThemeType) => {
  const [groupArray, setGroupArray] = useState<IdeaGroupType[]>(groups);
  const groupRefs = useRef<Record<number, any>>({});

  function setInput(keywords: string[]) {
    themeFieldFocused.set(true);
    suggestKeywordsOpen.set(false);
    additionalKeywordsOpen.set(true);
    themeInput.set(name);
    additionalKeywordsInput.set(keywords);
  }

  const downloadPpt = () => {
    Object.entries(groupRefs.current).forEach(([groupId, groupRef]) => {
      groupRef?.downloadPpt?.();
    });
  };

  return (
    <section className={`IdeaTheme`}>
      <div className="head">
        <h1 className="name"> {name} </h1>
        <Btn
          size="sm"
          color="primary"
          label="パワーポイント出力"
          onClick={downloadPpt}
        />
      </div>
      <div className="groups">
        {groupArray.map((group) => (
          <IdeaGroup
            key={group.id}
            ref={(el) => {
              if (el) groupRefs.current[group.id] = el;
            }}
            {...group}
            setInput={setInput}
            themeName={name}
          />
        ))}
      </div>
    </section>
  );
};

export default IdeaTheme;
