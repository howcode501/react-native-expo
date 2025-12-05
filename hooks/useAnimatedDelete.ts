import { useCallback, useState } from "react";

interface UseAnimatedDeleteState {
  deletingItems: Set<string>;
  markForDeletion: (itemId: string) => void;
  onAnimationComplete: (itemId: string) => void;
  isItemDeleting: (itemId: string) => boolean;
}

export const useAnimatedDelete = (): UseAnimatedDeleteState => {
  const [deletingItems, setDeletingItems] = useState<Set<string>>(new Set());

  const markForDeletion = useCallback((itemId: string) => {
    setDeletingItems((prev) => {
      const newSet = new Set(prev).add(itemId);
      return newSet;
    });
  }, []);

  const onAnimationComplete = useCallback((itemId: string) => {
    setDeletingItems((prev) => {
      const newSet = new Set(prev);
      newSet.delete(itemId);
      return newSet;
    });
  }, []);

  const isItemDeleting = useCallback((itemId: string) => {
    const result = deletingItems.has(itemId);
     return result;
  }, [deletingItems]);

  return {
    deletingItems,
    markForDeletion,
    onAnimationComplete,
    isItemDeleting,
  };
};

export default useAnimatedDelete;
