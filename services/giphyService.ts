import { Platform } from 'react-native';

// GIPHY API configuration
const GIPHY_API_BASE_URL = 'https://api.giphy.com/v1';
const GIPHY_API_KEY = 'M7mBu3bb79HWbV6cQAVdpalAlswgQMRj'; // Android key

export type ContentType = 'gifs' | 'stickers';

export interface GiphyGif {
  id: string;
  title: string;
  type?: 'gif' | 'sticker'; // Add type field to track content type
  images: {
    fixed_width: {
      url: string;
      width: string;
      height: string;
    };
    fixed_width_small: {
      url: string;
      width: string;
      height: string;
    };
    original: {
      url: string;
      width: string;
      height: string;
    };
    preview_gif: {
      url: string;
      width: string;
      height: string;
    };
    downsized: {
      url: string;
      width: string;
      height: string;
    };
    downsized_medium: {
      url: string;
      width: string;
      height: string;
    };
  };
  rating: string;
  user?: {
    display_name: string;
    username: string;
  };
}

export interface GiphyResponse {
  data: GiphyGif[];
  pagination: {
    total_count: number;
    count: number;
    offset: number;
  };
}

class GiphyService {
  private async makeRequest(endpoint: string, retryCount = 0): Promise<GiphyResponse> {
    const maxRetries = 2;
    
    try {
      const url = `${GIPHY_API_BASE_URL}${endpoint}&api_key=${GIPHY_API_KEY}`;
      
      // Log full URL for debugging (first attempt only)
      if (retryCount === 0) {
        console.log('GIPHY Request URL:', url.replace(GIPHY_API_KEY, 'API_KEY_HIDDEN'));
      }
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      
      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('GIPHY API error response:', errorText);
        throw new Error(`GIPHY API error: ${response.status} - ${errorText}`);
      }
      
      const data = await response.json();
      console.log('GIPHY response data count:', data.data?.length || 0);
      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const errorName = error instanceof Error ? error.name : 'UnknownError';
      
      // Retry logic for network errors
      if (retryCount < maxRetries && (errorMessage.includes('Network request failed') || errorName === 'AbortError')) {
        const delay = Math.pow(2, retryCount) * 1000;
        console.log(`Retrying GIPHY request in ${delay}ms (attempt ${retryCount + 1}/${maxRetries})...`);
        
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.makeRequest(endpoint, retryCount + 1);
      }
      
      console.error('GIPHY Service Error Details:', {
        name: errorName,
        message: errorMessage,
        endpoint,
        apiKey: GIPHY_API_KEY.substring(0, 8) + '...',
        platform: Platform.OS,
        baseUrl: GIPHY_API_BASE_URL,
        retryCount
      });
      
      // Return empty data instead of throwing to prevent UI crashes
      console.warn('Returning empty GIPHY response due to network error');
      return {
        data: [],
        pagination: {
          total_count: 0,
          count: 0,
          offset: 0
        }
      };
    }
  }

  async searchContent(query: string, contentType: ContentType = 'gifs', limit: number = 20, offset: number = 0): Promise<GiphyResponse> {
    const endpoint = `/${contentType}/search?q=${encodeURIComponent(query)}&limit=${limit}&offset=${offset}&rating=pg-13&lang=en`;
    const response = await this.makeRequest(endpoint);
    
    // Add type metadata to each item
    response.data = response.data.map(item => ({
      ...item,
      type: contentType === 'gifs' ? 'gif' : 'sticker'
    }));
    
    return response;
  }

  async getTrendingContent(contentType: ContentType = 'gifs', limit: number = 20, offset: number = 0): Promise<GiphyResponse> {
    const endpoint = `/${contentType}/trending?limit=${limit}&offset=${offset}&rating=pg-13`;
    const response = await this.makeRequest(endpoint);
    
    // Add type metadata to each item
    response.data = response.data.map(item => ({
      ...item,
      type: contentType === 'gifs' ? 'gif' : 'sticker'
    }));
    
    return response;
  }

  // Legacy methods for backward compatibility
  async searchGifs(query: string, limit: number = 20, offset: number = 0): Promise<GiphyResponse> {
    return this.searchContent(query, 'gifs', limit, offset);
  }

  async getTrendingGifs(limit: number = 20, offset: number = 0): Promise<GiphyResponse> {
    return this.getTrendingContent('gifs', limit, offset);
  }

  // New sticker methods
  async searchStickers(query: string, limit: number = 20, offset: number = 0): Promise<GiphyResponse> {
    return this.searchContent(query, 'stickers', limit, offset);
  }

  async getTrendingStickers(limit: number = 20, offset: number = 0): Promise<GiphyResponse> {
    return this.getTrendingContent('stickers', limit, offset);
  }

  async getContentById(contentId: string, contentType: ContentType = 'gifs'): Promise<{ data: GiphyGif }> {
    const endpoint = `/${contentType}/${contentId}`;
    const response = await this.makeRequest(endpoint);
    return { data: response.data[0] };
  }

  // Helper method to get the best URL for different use cases
  getGifUrl(gif: GiphyGif, size: 'small' | 'medium' | 'large' = 'medium'): string {
    switch (size) {
      case 'small':
        return gif.images.fixed_width_small?.url || gif.images.preview_gif?.url || gif.images.fixed_width?.url;
      case 'large':
        return gif.images.original?.url || gif.images.fixed_width?.url;
      case 'medium':
      default:
        return gif.images.fixed_width?.url || gif.images.downsized_medium?.url || gif.images.downsized?.url;
    }
  }

  // Get dimensions for a specific size
  getGifDimensions(gif: GiphyGif, size: 'small' | 'medium' | 'large' = 'medium'): { width: number; height: number } {
    let imageData;
    
    switch (size) {
      case 'small':
        imageData = gif.images.fixed_width_small || gif.images.preview_gif || gif.images.fixed_width;
        break;
      case 'large':
        imageData = gif.images.original || gif.images.fixed_width;
        break;
      case 'medium':
      default:
        imageData = gif.images.fixed_width || gif.images.downsized_medium || gif.images.downsized;
        break;
    }

    return {
      width: parseInt(imageData?.width || '200'),
      height: parseInt(imageData?.height || '200')
    };
  }
}

export const giphyService = new GiphyService();