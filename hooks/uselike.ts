import { postLikeAction } from '@/axios/services/feedService';
import { actions, obj } from '@/constants/feed/actions';
import { setUpdateAnswerReplyLike, setUpdateCommentReplayLike, setUpdateCommentsLike, setUpdateConfLike, setUpdateFeedLike } from '@/redux/slices/feedSlice/FeedSlice';
import { setConfLiked, setPostLiked, setRepostLiked } from '@/redux/slices/postsSlice/PostsSlice';
import { setUpdateMyProfilePostLike, setUpdateMyProfileRepostLike, setUpdateProfilePostLike, setUpdateProfileRepostLike } from '@/redux/slices/ProfileSlice/ProfileSlice';
import { setSavedConfLikes, setSavedPostLikes, setSavedRepostLikes } from '@/redux/slices/SettingsSlice/SettingsSlice';
import { useRoute } from '@react-navigation/native';
import { useAppDispatch } from './redux/useRedux';

type RouteName = string;

interface IActions {
  itemId: number;
  uuid?: string;
  feedType?: string;
  avatar?: string;
  replyId?: number;
  isLiked?: boolean;
}

interface IUpdateLikes extends IActions {
  obj: string;
  isLiked?: boolean;
  from?: string
}

export const useLike = () => {
  const route = useRoute();
  const dispatch = useAppDispatch();

  const normalizeName = (name: string): string => {
    switch (name) {
      case 'conf-preview':
        return 'Conf';
      case 'conf_preview':
        return 'Conf';
      // post_preview stays as is since we have specific actions for it
      default:
        return name;
    }
  };

  // Map feedType to the correct obj constant expected by the API
  const mapFeedTypeToObj = (feedType: string): string => {
    switch (feedType?.toLowerCase()) {
      case 'post':
        return obj.POST;
      case 'conf':
        return obj.CONF;
      case 'question':
        return obj.QUESTION;
      case 'repost':
        return obj.REPOST;
      case 'post_comment':
        return obj.POST_COMMENT;
      case 'conf_comment':
        return obj.CONF_COMMENT;
      case 'repost_comment':
        return obj.REPOST_COMMENT;
      default:
        return feedType;
    }
  };

  const likeActions: {
    [key: string]: {
      [key: string]: (args: IActions) => void;
    };
  } = {
    conf: {
      Conf: ({ itemId, isLiked }: IActions) => {
        dispatch(setUpdateConfLike(itemId));
        dispatch(setConfLiked({ id: itemId, isLiked: isLiked ?? false }));
      },
      '(settings)/saved-publications': ({ itemId, isLiked }: IActions) => {
        dispatch(setSavedConfLikes(itemId));
      },
    },
    post: {
      Feed: ({ itemId }) => {
        dispatch(setUpdateFeedLike(itemId));
      },
      post_preview: ({ itemId, isLiked }) => {
        // isLiked here represents the CURRENT state, so we need to toggle it for the reducer
        dispatch(setPostLiked({ id: itemId, isLiked: !isLiked }));
      },
      '(settings)/saved-publications': ({ itemId }) => {
        dispatch(setSavedPostLikes(itemId));
      },
      profile: ({ itemId }) => {
        dispatch(setUpdateProfilePostLike(itemId));
      },
      myProfile: ({ itemId }) => {
        dispatch(setUpdateMyProfilePostLike(itemId));
      }
    },
    repost: {
      Feed: ({ itemId }) => {
        dispatch(setUpdateFeedLike(itemId));
      },
      post_preview: ({ itemId, isLiked }) => {
        // isLiked here represents the CURRENT state, so we need to toggle it for the reducer
        dispatch(setRepostLiked({ id: itemId, isLiked: !isLiked }));
      },
      '(settings)/saved-publications': ({ itemId }) => {
        dispatch(setSavedRepostLikes(itemId));
      },
      profile: ({ itemId }) => {
        dispatch(setUpdateProfileRepostLike(itemId));
      },
      myProfile: ({ itemId }) => {
        dispatch(setUpdateMyProfileRepostLike(itemId));
      }
    },
    post_comment: {
      comment: ({ itemId }) => {
        dispatch(setUpdateCommentsLike(itemId));
      },
    },
    repost_comment: {
        comment: ({ itemId }) => {
        dispatch(setUpdateCommentsLike(itemId));
      },
    },
    conf_comment: {
      comment: ({ itemId }) => {
        dispatch(setUpdateCommentsLike(itemId));
      },
    },
    post_reply: {
      comment: ({ itemId, replyId }) => {
        if (typeof itemId === 'number' && typeof replyId === 'number') {
          dispatch(setUpdateCommentReplayLike({ commentId: itemId, replyId }));
        }
      }
    },
    conf_reply: {
      comment: ({ itemId, replyId }) => {
        if (typeof itemId === 'number' && typeof replyId === 'number') {
          dispatch(setUpdateCommentReplayLike({ commentId: itemId, replyId }));
        }
      }
    },
    repost_reply: {
      comment: ({ itemId, replyId }) => {
        if (typeof itemId === 'number' && typeof replyId === 'number') {
          dispatch(setUpdateCommentReplayLike({ commentId: itemId, replyId }));
        }
      }
    },
    question_reply: {
      answer: ({ itemId, replyId }) => {
        if (typeof itemId === 'number' && typeof replyId === 'number') {
          dispatch(setUpdateAnswerReplyLike({ answerId: itemId, replyId }));
        }
      }
    }
  };

  const updateLikes = async ({ obj: feedTypeObj, isLiked, itemId, replyId, uuid, from }: IUpdateLikes) => {
    const rawName = route.name as RouteName;
    let name: string = ""
    if (from) {
      name = from as RouteName;
    } else {
      name = normalizeName(rawName);
    }

    // Map the feedType to the correct obj constant
    const mappedObj = mapFeedTypeToObj(feedTypeObj);



    // Optimistically update the UI first (use original feedTypeObj for store updates)
    likeActions?.[feedTypeObj]?.[name]?.({
      itemId,
      uuid,
      isLiked,
      replyId,
    });

    try {
      // Prepare the API request data (use mappedObj for API call)
      // isLiked here represents the CURRENT state, so we need to toggle it
      const requestData = {
        action: isLiked ? actions.UNLIKE_TO : actions.LIKE_TO, // If currently liked, send unlike_to; if currently unliked, send like_to
        obj: mappedObj, // Use the mapped obj value
        id: replyId ? replyId : itemId, // For replies, use replyId; for comments, use itemId
      };


      // Make the API call and wait for response
      const response = await postLikeAction(requestData);


      // Check if the response is successful (status 200-299)
      if (response.status >= 200 && response.status < 300) {
        // The optimistic update was correct, no need to revert
      } else {
        // Revert the optimistic update
        likeActions?.[feedTypeObj]?.[name]?.({
          itemId,
          uuid,
          isLiked: isLiked,
          replyId
        });
      }
    } catch (error: any) {
      // Revert the optimistic update on error
      likeActions?.[feedTypeObj]?.[name]?.({
        itemId,
        uuid,
        isLiked: isLiked, 
        replyId
      });
    }
  };

  return updateLikes;
};
