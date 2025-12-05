import { useAppDispatch } from '@/hooks/redux/useRedux';
import { useEffect, useRef, useState } from 'react';

interface UseSearchSequencingOptions {
  searchAction: (query: string) => any;
  minQueryLength?: number;
}

/**
 * Universal hook for search request sequencing
 * Ensures only current query gets sent when previous request completes
 * Prevents spam requests and improves performance
 */
export const useSearchSequencing = ({ 
  searchAction, 
  minQueryLength = 1 
}: UseSearchSequencingOptions) => {
  const [isSearching, setIsSearching] = useState(false);
  const [requestCompleted, setRequestCompleted] = useState(0);
  const [currentQuery, setCurrentQuery] = useState<string | null>(null);
  const lastSearchedQuery = useRef<string | null>(null);
  const dispatch = useAppDispatch();

  // Effect to handle request sequencing
  useEffect(() => {
    if (currentQuery && currentQuery.trim().length >= minQueryLength) {
      // Only send request if query is different from the last searched query
      if (!isSearching && currentQuery !== lastSearchedQuery.current) {
        setIsSearching(true);
        const queryToSearch = currentQuery;
        
        dispatch(searchAction(queryToSearch))
          .finally(() => {
            setIsSearching(false);
            lastSearchedQuery.current = queryToSearch;
            // Increment counter to trigger re-evaluation
            setRequestCompleted(prev => prev + 1);
          });
      }
    } else if (!currentQuery || currentQuery.trim().length === 0) {
      // Clear state if query is empty
      setIsSearching(false);
      lastSearchedQuery.current = null;
    }
  }, [currentQuery, dispatch, requestCompleted, searchAction, minQueryLength, isSearching]);

  const searchWithSequencing = (query: string | null) => {
    setCurrentQuery(query);
  };

  return {
    searchWithSequencing,
    isSearching,
    requestCompleted, // Can be used as dependency in component useEffect
  };
};