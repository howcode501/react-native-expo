import { SHARE_BASE_URL } from '@/constants/share';
import { useCrypto } from './useCripto';

/**
 * Utility for testing deep links
 * Usage: Call generateTestUrl with a type and id to get a test URL
 */
export const useDeepLinkTesting = () => {
  const { encryptData } = useCrypto();

  const generateTestUrl = (type: 'post' | 'repost' | 'question' | 'conf', id: number, useCustomScheme = false) => {
    const encryptedId = encryptData(id);
    if (!encryptedId) {
      return null;
    }
    
    const testUrl = useCustomScheme 
      ? `huddle://share?type=${type}&id=${encryptedId}`
      : `${SHARE_BASE_URL}?type=${type}&id=${encryptedId}`;
    return testUrl;
  };

  const testDeepLink = (type: 'post' | 'repost' | 'question' | 'conf', id: number) => {
    const httpsUrl = generateTestUrl(type, id, false);
    const customUrl = generateTestUrl(type, id, true);
    
    if (httpsUrl && customUrl) {

    }
  };

  return {
    generateTestUrl,
    testDeepLink
  };
};
