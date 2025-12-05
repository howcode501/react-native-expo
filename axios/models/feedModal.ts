export interface ILike {
    action: string
    obj: string
    id: number
}
export interface ISaveFeed {
    type: string,
    object_id: number,
}
export interface ILikes {
    type: string,
    id: number,
    url?: string | null,
}
export interface IComment {
    url?: string | null
    id: number,
}
export interface IGetReplay {
    url?: string | null
    id: number,
}
export interface IGetAnswerById {
    url?: string | null
    id: number,
}
export interface IGetAnswerReplay {
    url?: string | null
    id: number,
}
export interface IPostComment {
    content?: string
    post: number,
    images?: string[]
}
export interface IConfComment {
    content?: string
    conf: number,
    images?: string[]
}
export interface IRePostComment {
    content?: string
    repost: number,
    images?: string[]
}
export interface IPostAnswer {
    content?: string
    question: number,
    images?: string[]
}
export interface IPostAnswerReplay {
    content?: string
    answer?: number,
    images?: string[]
}
export interface IAddPost {
    content: string
    region?: number,
    images?: string[]
}
export interface IAddQuestion {
    title: string
    content: string
    tags?: any
    region?: number,
    images?: string[]
}
export interface IAddConf {
    content: string
    region?: number,
}
export interface IReplay {
    content: string
    comment: number,
}
export interface IRpost {
    feed_obj_type: string,
    feed_obj_id: number
    content: string,
    region: number
}
export interface IQuestionRate {
    action: string,
    rate: string,
    obj: string,
    id: number,
}
export interface IFeedReport {
    main_cause: string,
    content: string,
    feed_type: string,
    object_id: number,
    images: string[]
}


