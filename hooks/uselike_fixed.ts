import { postLikeAction } from '@/axios/services/feedService';
import { actions, obj } from '@/constants/feed/actions';
import { setUpdateCommentsLike, setUpdateConfLike, setUpdateFeedLike } from '@/redux/slices/feedSlice/FeedSlice';
import { setConfLiked, setPostLiked } from '@/redux/slices/postsSlice/PostsSlice';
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
        dispatch(setPostLiked({ id: itemId, isLiked: isLiked ?? false }));
        // Don't call setUpdateFeedLike here - post_preview uses postsSlice, not feedSlice
      },
      '(settings)/saved-publications': ({ itemId }) => {
        dispatch(setSavedPostLikes(itemId));
      },
    },
    repost: {
      Feed: ({ itemId }) => {
        dispatch(setUpdateFeedLike(itemId));
      },
      '(settings)/saved-publications': ({ itemId }) => {
        dispatch(setSavedRepostLikes(itemId));
      },
    },
    post_comment: {
      '(main)': ({ itemId }) => {
        dispatch(setUpdateCommentsLike(itemId));
      },
    },
    repost_comment: {
      '(main)': ({ itemId }) => {
        dispatch(setUpdateCommentsLike(itemId));
      },
    },
  };

  const updateLikes = async ({ obj: feedTypeObj, isLiked, itemId, uuid }: IUpdateLikes) => {
    const rawName = route.name as RouteName;
    const name = normalizeName(rawName);
    
    // Map the feedType to the correct obj constant
    const mappedObj = mapFeedTypeToObj(feedTypeObj);

    // Optimistically update the UI first (use original feedTypeObj for store updates)
    likeActions?.[feedTypeObj]?.[name]?.({
      itemId,
      uuid,
      isLiked,
    });

    try {
      // Prepare the API request data (use mappedObj for API call)
      // isLiked here represents the TARGET state (what we want to achieve)
      const requestData = {
        action: isLiked ? actions.LIKE_TO : actions.UNLIKE_TO, // If target is liked, send like_to; if target is unliked, send unlike_to
        obj: mappedObj, // Use the mapped obj value
        id: itemId,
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
          isLiked: !isLiked, // Revert to original state
        });
      }
    } catch (error: any) {
      // Revert the optimistic update on error
      likeActions?.[feedTypeObj]?.[name]?.({
        itemId,
        uuid,
        isLiked: !isLiked, // Revert to original state
      });
    }
  };

  return updateLikes;
};
