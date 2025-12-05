export interface IInitialState {
   loading: boolean,
   confLoading: boolean,
   feedLoading: boolean,
   refreshing: boolean,
   confRefreshing: boolean,
   error: string | null
   confs: any
   comments: any
   mixedFeeds: any
   likes: any
   postId: null | number
   feedTypeObj: null | string
   answers: any
}

export interface IConf {
   count: number,
   next: string | null,
   previous: string | null,


}

export interface IConfResults {
   id: number,
   created_date: string,
   updated_at: string,
   likes: ILikes,
   content: string,
   censor_check: string,
   region: number,
   detailed_markdown: any,
   feed_type: string,
   is_saved: ISaved,
   comments_count: number,
   reposts_count: number,
   isShowComment: boolean
}

export interface ILikes {
   is_liked: boolean,
   count: number,
}
export interface ISaved {
   saved: boolean,
   id: null | number,
}

export interface IDataAddedAnswer {
   data: any,
   images: string[]
}






