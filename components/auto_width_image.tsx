import { SmartImageUtil } from "@/utils/imageUtils/smartImageUtil";
import { screenWidth } from "@/utils/ResponsiveSize";
import React, { useMemo } from "react";
import {
  DimensionValue,
  Image,
  ImageStyle,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';
import validator from 'validator';

interface AutoWidthImageProps {
  source: any;
  height?: DimensionValue;
  style?: StyleProp<ImageStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  isMultipleImages?: boolean; // New prop to indicate if there are multiple images
  totalImages?: number; // Total number of images in the set
  allImageUrls?: string[]; // All image URLs in this publication to calculate unified height
  maxHeight?: number; // Custom maximum height (default: 400 for feed, 150 for edit screens)
}

const AutoWidthImage: React.FC<AutoWidthImageProps> = ({
  source,
  height = "100%",
  style,
  containerStyle,
  isMultipleImages = false,
  totalImages = 1,
  allImageUrls = [],
  maxHeight = 400, // Default for feed, can be overridden for edit screens
}) => {
  // Extract image dimensions from URL if available
  const extractDimensionsFromUrl = (
    url: string,
  ): { width: number; height: number } | null => {
    // Look for pattern like "processing_G0oWUvHEyHGO_1000x1000.png" or "image_1920x1080.jpg"
    // Match the last occurrence of dimensions in the URL to get the final processed size
    const dimensionMatches = [...url.matchAll(/(\d+)x(\d+)/g)];
    if (dimensionMatches.length > 0) {
      // Get the last match (most likely the final processed dimensions)
      const lastMatch = dimensionMatches[dimensionMatches.length - 1];
      const width = parseInt(lastMatch[1], 10);
      const height = parseInt(lastMatch[2], 10);
     
      // Basic validation to ensure reasonable dimensions
      if (width > 0 && height > 0 && width <= 8000 && height <= 8000) {
        return { width, height };
      }
    }
    
    return null;
  };

  // Calculate unified height for all images in this publication
  const calculateUnifiedHeight = (
    imageUrls: string[],
    targetWidth: number,
    customMaxHeight: number
  ): number => {
    const MAX_HEIGHT = customMaxHeight;
    const MIN_HEIGHT = customMaxHeight === 150 ? 100 : 250; // Lower min for edit screens

    if (imageUrls.length === 0) {
      return Math.round((MAX_HEIGHT + MIN_HEIGHT) / 2); // 325px fallback
    }

    // Extract dimensions for all images
    const imageDimensions = imageUrls.map(url => extractDimensionsFromUrl(url)).filter(Boolean);

    if (imageDimensions.length === 0) {
      return Math.round((MAX_HEIGHT + MIN_HEIGHT) / 2); // 325px fallback
    }

    // Calculate what height each image would need for the target width
    const calculatedHeights = imageDimensions.map(dims => {
      const aspectRatio = dims!.width / dims!.height;
      return Math.round(targetWidth / aspectRatio);
    });

    // Find the best unified height that works for most images
    const sortedHeights = [...calculatedHeights].sort((a, b) => a - b);
    let unifiedHeight: number;

    if (sortedHeights.length === 1) {
      unifiedHeight = sortedHeights[0];
    } else if (sortedHeights.length === 2) {
      // For 2 images, find a balance that works for both
      const [height1, height2] = sortedHeights;
      const difference = height2 - height1;
      
      if (difference <= 100) {
        // If heights are similar, use average
        unifiedHeight = Math.round((height1 + height2) / 2);
      } else {
        // If very different, bias towards the smaller one to avoid too much cropping
        unifiedHeight = Math.round(height1 + (difference * 0.3));
      }
    } else {
      // For 3+ images, use a more sophisticated approach
      const mean = sortedHeights.reduce((a, b) => a + b, 0) / sortedHeights.length;
      const medianIndex = Math.floor(sortedHeights.length / 2);
      const median = sortedHeights.length % 2 === 0 
        ? (sortedHeights[medianIndex - 1] + sortedHeights[medianIndex]) / 2
        : sortedHeights[medianIndex];
      
      // Use weighted average of median and mean, biasing towards smaller values for better feed density
      unifiedHeight = Math.round((median * 0.6) + (mean * 0.4));
      
      // But don't go below the 25th percentile to avoid too much cropping
      const quarterIndex = Math.floor(sortedHeights.length / 4);
      const minAllowed = sortedHeights[quarterIndex];
      unifiedHeight = Math.max(unifiedHeight, minAllowed);
    }

    // Apply constraints
    if (unifiedHeight > MAX_HEIGHT) {
      unifiedHeight = MAX_HEIGHT;
    } else if (unifiedHeight < MIN_HEIGHT) {
      unifiedHeight = MIN_HEIGHT;
    }

    // Debug logging

    return unifiedHeight;
  };

  // Calculate optimal display dimensions
  const calculateDisplayDimensions = useMemo(() => {
    const imageUrl = source?.uri || "";
    
    // Available screen width (accounting for padding from RecPostItem: 16px on each side)
    const availableWidth = screenWidth - 32; // 16px padding on each side
    
    // Determine if this is a compact context (edit/add screens)
    const isCompactContext = maxHeight <= 150;

    let targetWidth: number;
    let targetHeight: number;

    if (isCompactContext) {
      // For compact contexts: Scale down proportionally to fit within constraints
      const originalDimensions = extractDimensionsFromUrl(imageUrl);
      
      if (originalDimensions) {
        const aspectRatio = originalDimensions.width / originalDimensions.height;
        
        // Calculate maximum available width based on context
        const maxCompactWidth = Math.round(availableWidth * (isMultipleImages ? 0.6 : 0.8));
        
        // Calculate dimensions that fit within both width and height constraints
        // Try fitting by height first
        let scaledWidth = Math.round(maxHeight * aspectRatio);
        let scaledHeight = maxHeight;
        
        // If width exceeds constraint, scale by width instead
        if (scaledWidth > maxCompactWidth) {
          scaledWidth = maxCompactWidth;
          scaledHeight = Math.round(scaledWidth / aspectRatio);
        }
        
        // Ensure minimum dimensions
        const minSize = 80;
        if (scaledWidth < minSize || scaledHeight < minSize) {
          if (aspectRatio >= 1) {
            // Wider image: set width to minimum
            scaledWidth = minSize;
            scaledHeight = Math.round(minSize / aspectRatio);
          } else {
            // Taller image: set height to minimum  
            scaledHeight = minSize;
            scaledWidth = Math.round(minSize * aspectRatio);
          }
        }
        
        targetWidth = scaledWidth;
        targetHeight = scaledHeight;
      } else {
        // Fallback: use proportional dimensions
        targetWidth = Math.round(availableWidth * (isMultipleImages ? 0.5 : 0.6));
        targetHeight = maxHeight;
      }
      
    } else {
      // For feed contexts: Calculate width first, then height
      if (isMultipleImages || totalImages > 1) {
        // For feed with multiple images: use ~70% width to indicate scrollability
        targetWidth = Math.round(availableWidth * 0.7);
      } else {
        // For feed with single image: use 100% width
        targetWidth = availableWidth;
      }
      
      // Calculate height based on width for feed contexts
      const imageUrlsToAnalyze = allImageUrls.length > 0 ? allImageUrls : [imageUrl];
      targetHeight = calculateUnifiedHeight(imageUrlsToAnalyze, targetWidth, maxHeight);
    }

    // Debug logging (can be removed in production)

    return {
      width: targetWidth,
      height: targetHeight,
    };
  }, [source?.uri, isMultipleImages, totalImages, allImageUrls]);

  return (
    <View
      style={[
        {
          width: calculateDisplayDimensions.width,
          height: calculateDisplayDimensions.height,
          alignSelf: isMultipleImages ? "flex-start" : "stretch", // Stretch for single, flex-start for multiple
          overflow: "hidden",
          borderRadius: 10,
        },
        containerStyle,
      ]}
    >
      {validator.isURL(source.uri) ? (
        <SmartImageUtil
          imgKey={source.uri}
          borderRadius={10}
          width={calculateDisplayDimensions.width}
          height={calculateDisplayDimensions.height}
          onLoad={() => {}}
          onError={() => {}}
          style={{}}
        />
      ) : (
        <Image
          source={{ uri: source.uri }}
          style={[
            {
              width: calculateDisplayDimensions.width,
              height: calculateDisplayDimensions.height,
              borderRadius: 10,
            },
            style,
          ]}
          resizeMode="cover" // Use cover to maintain aspect ratio and crop if needed
        />
      )}
    </View>
  );
};

export default AutoWidthImage;
