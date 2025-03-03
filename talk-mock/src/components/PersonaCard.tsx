import PersonShape from '@components/shapes/PersonShape'
import BalloonShape from '@components/shapes/BalloonShape'
import type { PersonaTypes } from '../types/Persona.types.ts'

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
    return (
        <li className="PersonaCard">
            <div className="image">
                <img
                    loading="lazy"
                    src={thumb_file_path}
                    width="200"
                    height="178"
                    alt=""
                />
            </div>
            <div className="inner">
                <div className="top">
                    <div className="item">
                        <button className="btn">
                            <span>
                                <PersonShape />
                            </span>
                            <span>プロフィール詳細</span>
                        </button>
                    </div>
                    <div className="item">
                        <button className="btn">
                            <span>
                                <BalloonShape />
                            </span>
                            <span>チャットを始める</span>
                        </button>
                    </div>
                </div>
                <div className="bottom">
                    <div className="name">
                        <span>{name}</span>
                        <span className="age">({age})</span>
                    </div>
                    <div className="identity">{other_description}</div>
                </div>
            </div>
        </li>
    )
}

export default PersonaCard
