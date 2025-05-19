import {
    type IdeaThemeType,
    type IdeaType,
} from "../types/idea.types.ts";
import { useState, useRef, useEffect } from "react";
import {
    themeFieldFocused,
    themeInput,
    suggestKeywordsOpen,
    additionalKeywordsOpen,
    additionalKeywordsInput,
} from '@store/store.ts'
import IdeaGroup from '@components/IdeaGroup'
import Btn from 'package/mock-components/Btn.tsx'
import { useTranslation } from 'react-i18next'
const IdeaTheme = ({
    id,
    name,
    groups,
    isNew,
    updateIdeas = () => {},
}: IdeaThemeType) => {
    const { t } = useTranslation()
    const groupRefs = useRef<Record<number, any>>({});

    useEffect(() => {
      const groupIds = groups.map(g => g.id);
      Object.keys(groupRefs.current).forEach((id) => {
        if (!groupIds.includes(Number(id))) {
          delete groupRefs.current[id];
        }
      });
    }, [groups]);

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

  const handleUpdateIdeas = (group_id: number, ideas: IdeaType[]) => {
      updateIdeas(id, group_id, ideas)
  }

  return (
    <section className={`IdeaTheme`}>
      <div className="head">
        <h1 className="name"> {name} </h1>
        {
          !isNew && (
            <Btn
              size="sm"
              color="primary"
              label={t('idea.common.exportPPT')}
              onClick={downloadPpt}
            />
          )
        }
      </div>
      <div className="groups">
        {groups.map((group) => (
          <IdeaGroup
            key={`${id}-${group.id}`}
            ref={(el) => {
              if (el) groupRefs.current[group.id] = el;
            }}
            theme_id={id}
            {...group}
            setInput={setInput}
            themeName={name}
            updateIdeas={handleUpdateIdeas}
            isNew={isNew}
          />
        ))}
      </div>
    </section>
  );
};

export default IdeaTheme;