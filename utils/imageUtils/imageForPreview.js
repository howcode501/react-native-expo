import React, { useEffect, useMemo } from "react";
import { StyleSheet, View, Dimensions } from "react-native";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import { Buffer } from "buffer";
import { IMAGE_CONSTANTS } from "@/constants/imageConstants";

const { BUCKET_NAME, IMAGE_HANDLER } = IMAGE_CONSTANTS;
 
const { width } = Dimensions.get("window");

export const ImageForPreviews = ({ imgKey, ...imageProps }) => {
  let url = "";
  if (imgKey?.split(".com")[1].slice(1).startsWith(BUCKET_NAME)) {
    url = imgKey?.split(".com/" + BUCKET_NAME)[1].slice(1);
  } else {
    url = imgKey?.split(".com/")[1];
  }

  const getImageSizes = () => {
    const imgSizes = imgKey?.split(".png")[0].split("_");
    let imgWidth = imgSizes[imgSizes.length - 1]?.split("x")[0];
    let imgHeight = imgSizes[imgSizes.length - 1]?.split("x")[1];

    if (imgWidth < 500) {
      imgHeight = 1000;
      imgWidth = 1000;
    }

    return [imgWidth, imgHeight];
  };

  const uri = useMemo(() => {
    const sizes = getImageSizes();
    const imageRequest = JSON.stringify({
      bucket: BUCKET_NAME,
      key: url,
      edits: {
        resize: {
          width: sizes[0],
          height: sizes[1],
          fit: "cover",
        },
      },
    });

    const encoded = Buffer.from(imageRequest).toString("base64");
    return `${IMAGE_HANDLER}/${encoded}`;
  }, [imgKey]);

  const scale = useSharedValue(1);

  const pinchGesture = Gesture.Pinch()
    .onUpdate((event) => {
      scale.value = event.scale;
    })
    .onEnd(() => {
      scale.value = withTiming(1, { duration: 200 });
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const [imgWidth, imgHeight] = getImageSizes();
 

  return (
    <View style={styles.gestureContainer}>
      <GestureDetector gesture={pinchGesture}>
        <Animated.View style={styles.imageWrapper}>
          <Animated.Image
            source={{ uri }}
            style={[
              styles.image,
              animatedStyle,
              { width, height: (imgHeight / imgWidth) * width },
            ]}
            resizeMode="contain"
            {...imageProps}
          />
        </Animated.View>
      </GestureDetector>
    </View>
  );
};

const styles = StyleSheet.create({
  gestureContainer: {
    flex: 1, // Make sure the gesture container takes up the full screen
  },
  imageWrapper: {
    flex: 1, // Ensures the gesture detector covers the full screen
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    width: 300,
    height: 400,
  },
});

export default ImageForPreviews;
