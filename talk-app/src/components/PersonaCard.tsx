import PersonShape from '@components/shapes/PersonShape'
import BalloonShape from '@components/shapes/BalloonShape'
import type { PersonaTypes } from '../types/Persona.types.ts'
import { useStore } from '@nanostores/react'
import {
    personaDetailOpened,
    bottomAppBarOpened,
    BackfaceScrollingDisabled,
} from '@store/store.ts'
import type { Persona } from 'src/server/types/index.ts'

const PersonaCard = ({
    id,
    name,
    profile_description,
    other_description,
    original_file,
    thumb_file,
    created_at,
    extraction_prompt,
    format_extraction_prompt,
    chat_prompt,
    status,
    img_gen_model,
    img_gen_prompt,
}: Persona) => {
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
                    src={thumb_file && URL.createObjectURL(thumb_file)}
                    width="200"
                    height="200"
                    alt=""
                />
            </div>
            <div className="inner">
                <div className="profile">
                    <div className="name">
                        <span>{name}</span>
                        {/* <span className="age">({age})</span> */}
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
