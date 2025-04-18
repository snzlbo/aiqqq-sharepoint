import React from 'react'

type ChatBalloonSelfProps = {
    content: string
}

const ChatBalloonSelf: React.FC<ChatBalloonSelfProps> = ({ content }) => {
    const splitString = (value: string = '') => {
        return value.split(/(\n)/)
    }

    return (
        <div className="chat chat--self">
            <div className="ChatBalloon ChatBalloon--self">
                <div className="prose">
                    <p>
                        {splitString(content).map(
                            (string: string, index: number) => {
                                return string.match(/\n/) ? (
                                    <br key={`line-break-${index}`} />
                                ) : (
                                    <span key={`text-${index}`}>{string}</span>
                                )
                            }
                        )}
                    </p>
                </div>
            </div>
        </div>
    )
}

export default ChatBalloonSelf
