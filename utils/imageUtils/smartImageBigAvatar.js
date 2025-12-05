import { Image, StyleSheet } from "react-native";
import React, { useMemo } from "react";
import { Buffer } from "buffer";
import { rs } from "../../styles/responsiveSize";
import { IMAGE_CONSTANTS } from "@/constants/imageConstants";

const { BUCKET_NAME, IMAGE_HANDLER } = IMAGE_CONSTANTS;

export const SmartImageBigAvatar = ({ imgKey }) => {
  let url = "";
  if (imgKey?.split(".com")[1].slice(1).startsWith(BUCKET_NAME)) {
    url = imgKey?.split(".com/" + BUCKET_NAME)[1].slice(1);
  } else {
    url = imgKey?.split(".com/")[1];
  }

  const uri = useMemo(() => {
    const imageRequest = JSON.stringify({
      bucket: BUCKET_NAME,
      key: url,
      edits: {
        resize: {
          width: rs(150),
          height: rs(150),
          fit: "cover",
        },
      },
    });

    const encoded = Buffer.from(imageRequest).toString("base64");
    return `${IMAGE_HANDLER}/${encoded}`;
  }, [imgKey]);

  return <Image source={{ uri }} style={styles.img} />;
};

const styles = StyleSheet.create({
  img: {
    width: rs(150),
    height: rs(150),
    borderRadius: 100,
    resizeMode: "contain",
  },
});
