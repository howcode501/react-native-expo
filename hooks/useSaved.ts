import { deleteSavedFeed, postSavedFeed } from "@/axios/services/feedService";
import {
  setUpdateConfSavedState,
  setUpdateFeedSavedState,
} from "@/redux/slices/feedSlice/FeedSlice";
import {
  setConfSavedState,
  setPostSaved,
  setQuestionSavedState,
  setRepostSaved,
} from "@/redux/slices/postsSlice/PostsSlice";
import { setUpdateMyProfilePostSavedState, setUpdateMyProfileQuestionSavedState, setUpdateMyProfileRepostSavedState, setUpdateProfilePostSavedState, setUpdateProfileQuestionSavedState, setUpdateProfileRepostSavedState } from "@/redux/slices/ProfileSlice/ProfileSlice";
import {
  setSavedConfSaved,
  setSavedFeedPostSaved,
  setSavedQuestionsSaved,
  setSavedRepostSaved,
} from "@/redux/slices/SettingsSlice/SettingsSlice";
import { useRoute } from "@react-navigation/native";
import { useRef } from "react";
import { useAppDispatch } from "./redux/useRedux";

type RouteName = "Conf" | "Feed" | "conf-preview";

interface IActions {
  id: number;
  feedType?: string;
  savedId?: number | null;
}

interface ISaved {
  id: number;
  feedType: string;
  isSaved: boolean;
  savedId?: number | null;
  forceRouteName?: string; // Add optional parameter to override route name
}

export const useSaved = () => {
  const route = useRoute();
  const dispatch = useAppDispatch();
  
  // Refs for managing debouncing state
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialStateRef = useRef<{[key: string]: {isSaved: boolean, savedId: number | null | undefined}} | null>(null);
  const finalStateRef = useRef<{[key: string]: {isSaved: boolean, savedId: number | null | undefined}} | null>(null);

  const savedActions: {
    [key: string]: {
      [key: string]: (args: IActions) => void;
    };
  } = {
    profile: {
      post: ({ id, savedId }: IActions) => {
        dispatch(setUpdateProfilePostSavedState({ id, isSavedId: savedId }));
      },
      question: ({ id, savedId }: IActions) => {
        dispatch(setUpdateProfileQuestionSavedState({ id, isSavedId: savedId }));
      },
      repost: ({ id, savedId }: IActions) => {
        dispatch(setUpdateProfileRepostSavedState({ id, isSavedId: savedId }));
      }
    },
    myProfile: {
      post: ({ id, savedId }: IActions) => {
        dispatch(setUpdateMyProfilePostSavedState({ id, isSavedId: savedId }));
      },
      question: ({ id, savedId }: IActions) => {
        dispatch(setUpdateMyProfileQuestionSavedState({ id, isSavedId: savedId }));
      },
      repost: ({ id, savedId }: IActions) => {
        dispatch(setUpdateMyProfileRepostSavedState({ id, isSavedId: savedId }));
      }
    },
    Conf: {
      conf: ({ id, savedId }: IActions) => {
        dispatch(setUpdateConfSavedState({ id, isSavedId: savedId }));
        dispatch(setConfSavedState({ id, isSavedId: savedId ?? null }));
      },
    },
    Feed: {
      post: ({ id, savedId }: IActions) => {
        dispatch(setUpdateFeedSavedState({ id, isSavedId: savedId }));
      },
      repost: ({ id, savedId }: IActions) => {
        dispatch(setUpdateFeedSavedState({ id, isSavedId: savedId }));
      },
      question: ({ id, savedId }: IActions) => {
        dispatch(setUpdateFeedSavedState({ id, isSavedId: savedId }));
      },
    },
    "conf-preview": {
      conf: ({ id, savedId }: IActions) => {
        dispatch(setUpdateConfSavedState({ id, isSavedId: savedId }));
        dispatch(setConfSavedState({ id, isSavedId: savedId ?? null }));
      },
    },
    "question-preview": {
      question: ({ id, savedId }: IActions) => {
        dispatch(setUpdateFeedSavedState({ id, isSavedId: savedId }));
        dispatch(setQuestionSavedState({ id, isSavedId: savedId }));
      },
    },
    post_preview: {
      post: ({ id, savedId }: IActions) => {
        dispatch(setUpdateFeedSavedState({ id, isSavedId: savedId }));
        dispatch(setPostSaved({ id, isSavedId: savedId ?? null }));
      },
      repost: ({ id, savedId }: IActions) => {
        dispatch(setUpdateFeedSavedState({ id, isSavedId: savedId }));
        dispatch(setRepostSaved({ id, isSavedId: savedId ?? null }));
      },
    },
    "(settings)/saved-publications": {
      post: ({ id, savedId }: IActions) => {
        dispatch(setUpdateFeedSavedState({ id, isSavedId: savedId }));
        dispatch(setSavedFeedPostSaved({ id, isSavedId: savedId }));
      },
      repost: ({ id, savedId }: IActions) => {
        dispatch(setUpdateFeedSavedState({ id, isSavedId: savedId }));
        dispatch(setSavedRepostSaved({ id, isSavedId: savedId }));
      },
      question: ({ id, savedId }: IActions) => {
        dispatch(setUpdateFeedSavedState({ id, isSavedId: savedId }));
        dispatch(setSavedQuestionsSaved({ id, isSavedId: savedId }));
      },
      conf: ({ id, savedId }: IActions) => {
        dispatch(setUpdateConfSavedState({ id, isSavedId: savedId }));
        dispatch(setSavedConfSaved({ id, isSavedId: savedId }));
      },
    },
  };

  const saved = ({ id, feedType, isSaved, savedId, forceRouteName }: ISaved) => {
    const name = (forceRouteName || route.name) as RouteName;
    const itemKey = `${name}-${feedType}-${id}`;
    
    
    // Initialize tracking if this is the first interaction
    if (!initialStateRef.current) {
      initialStateRef.current = {};
    }
    if (!finalStateRef.current) {
      finalStateRef.current = {};
    }
    
    // Store initial state if this is the first click for this item
    if (!initialStateRef.current[itemKey]) {
      initialStateRef.current[itemKey] = { isSaved, savedId };

    }
    
    // Calculate new state based on current action
    const newIsSaved = !isSaved;
    // When saving: use existing savedId if available, otherwise use -1 as placeholder
    // When unsaving: always set to null
    const newSavedId = newIsSaved ? (savedId && savedId !== -1 ? savedId : -1) : null;
    
    // Store the final state (this gets updated with each click)
    finalStateRef.current[itemKey] = { isSaved: newIsSaved, savedId: newSavedId };
    
    
    // Apply optimistic update immediately
    savedActions?.[name]?.[feedType]?.({
      id,
      savedId: newSavedId,
    });
    
    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    // Set new timeout for API call
    timeoutRef.current = setTimeout(() => {
      const initialState = initialStateRef.current?.[itemKey];
      const finalState = finalStateRef.current?.[itemKey];
      
      
      // Compare initial and final states
      if (initialState && finalState) {
        const stateChanged = initialState.isSaved !== finalState.isSaved;
        
        if (!stateChanged) {
          
          // Clean up tracking for this item
          delete initialStateRef.current![itemKey];
          delete finalStateRef.current![itemKey];
          return;
        }
        
        
        // Make the appropriate API call based on final state
        if (finalState.isSaved) {
          // User wants to save
          const saveData = { type: feedType, object_id: id };
          
          postSavedFeed(saveData)
            .then((res) => {
              
              // Update with real savedId from API
              savedActions?.[name]?.[feedType]?.({
                id,
                savedId: res.data.id,
              });
            })
            .catch((error) => {
              // Check if the error is "already saved" - treat this as success
              const errorMessage = error.response?.data?.feed?.[0] || error.response?.data?.detail || '';
              if (errorMessage.includes('already saved')) {
                const savedId = error.response?.data?.id || -1;
                savedActions?.[name]?.[feedType]?.({
                  id,
                  savedId: savedId,
                });
                return;
              }
              
              // For other errors, revert to initial state
              savedActions?.[name]?.[feedType]?.({
                id,
                savedId: initialState.savedId,
              });
              
            });
        } else {
          // User wants to unsave
          let savedIdToDelete = initialState.savedId;
          
          // If the initial savedId is invalid (like -1), we need to skip the delete
          // This can happen if the item was optimistically saved but we don't have the real ID
          if (savedIdToDelete === -1 || savedIdToDelete === null || savedIdToDelete === undefined) {
            
            // The item is already shown as unsaved in the UI (optimistic update)
            // No need to make API call since there's nothing to delete on server
            return;
          }
          
          
          deleteSavedFeed(savedIdToDelete as number)
            .then(() => {
            })
            .catch((error) => {
              
              // Check if it's a 404 (item already deleted or doesn't exist)
              if (error.response?.status === 404) {
                return;
              }
              
              // For other errors, revert to initial state
              savedActions?.[name]?.[feedType]?.({
                id,
                savedId: initialState.savedId,
              });
            });
        }
      }
      
      // Clean up tracking for this item
      if (initialStateRef.current) delete initialStateRef.current[itemKey];
      if (finalStateRef.current) delete finalStateRef.current[itemKey];
      
    }, 1000); // 1 second debounce delay
  };

  return {
    saved,
  };
};
