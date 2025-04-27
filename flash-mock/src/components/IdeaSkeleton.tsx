import React from 'react'

interface IdeaSkeletonProps {
    type: 'generating' | 'empty'
}

const IdeaSkeleton = ({ type }: IdeaSkeletonProps) => {
    return (
        <div className={`Idea skeleton Idea--${type}`}>
            <div className="inner">
                <div className="thumbnail">
                    <div className={`generate`}>
                        <div className="spacer">
                            <div className="btn blinking-skeleton"></div>
                        </div>
                    </div>
                </div>
                <div className="detail">
                    <div className="name">
                        <div className="title">
                            <div className="inline-placeholder blinking-skeleton"></div>
                        </div>
                        <div className="bookmark">
                            <div className="icon icon--skeleton blinking-skeleton"></div>
                        </div>
                    </div>
                    <div className="text text--skeleton">
                        <div className="inline-placeholder blinking-skeleton"></div>
                        <div className="inline-placeholder blinking-skeleton"></div>
                        <div className="inline-placeholder blinking-skeleton"></div>
                        <div className="inline-placeholder blinking-skeleton"></div>
                        <div className="inline-placeholder blinking-skeleton"></div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default IdeaSkeleton
