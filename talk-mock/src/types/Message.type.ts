export type MessageType = {
    id: string
    sender: 'self' | 'other'
    content: string
    dummyContentId?: string //'generating' | 'sample1' | 'sample2' | 'sample3'
    generating?: boolean
}
