import PersonShape from '@components/shapes/PersonShape'
import BalloonShape from '@components/shapes/BalloonShape'
import type { PersonaTypes } from '../types/Persona.types.ts'
import { useStore } from '@nanostores/react'
import {
    personaDetailOpened,
    bottomAppBarOpened,
    BackfaceScrollingDisabled,
} from '@store/store.ts'

const PersonaCard = ({
    id,
    name,
    age,
    profile_description,
    other_description,
    original_file_path,
    thumb_file_path,
    created_at,
    extraction_prompt,
    format_extraction_prompt,
    chat_prompt,
    status,
    dalle_prompt,
}: PersonaTypes) => {
    const isPersonaDetailOpened = useStore(personaDetailOpened)
    const personaDetailOpen = () => {
        console.log('ペルソナ詳細を開く')
        /*
        personaDetailOpened.set(!isPersonaDetailOpened)
        bottomAppBarOpened.set(false)
        BackfaceScrollingDisabled.set(true)
        */
    }

    return (
        <li className="PersonaCard">
            <div className="image">
                <img
                    loading="lazy"
                    src={thumb_file_path}
                    width="200"
                    height="200"
                    alt=""
                />
            </div>
            <div className="inner">
                <div className="profile">
                    <div className="name">
                        <span>{name}</span>
                        <span className="age">({age})</span>
                    </div>
                    <div className="identity">{other_description}</div>
                </div>
                <div className="navigation">
                    <div className="item pt-3">
                        <button className="btn" onClick={personaDetailOpen}>
                            <span>
                                <PersonShape />
                            </span>
                            <span>詳細</span>
                        </button>
                    </div>
                    <div className="item">
                        <button className="btn">
                            <span>
                                <BalloonShape />
                            </span>
                            <span>トークする</span>
                        </button>
                    </div>
                </div>
            </div>
        </li>
    )
}

export default PersonaCard
