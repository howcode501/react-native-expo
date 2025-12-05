import { Image } from "react-native";
import React, { useMemo } from "react";
import { Buffer } from "buffer";
import { BUCKET_NAME, IMAGE_HANDLER } from "@env";

export const SmartImageForPreview = ({ imgKey, width, height, borderRadius }) => {
  let url  = ""
  if (imgKey?.split(".com")[1].slice(1).startsWith(BUCKET_NAME)) {
    url = imgKey?.split(".com/"+ BUCKET_NAME)[1].slice(1)
  } else {
    url = imgKey?.split(".com/")[1]
  }
  const uri = useMemo(() => {
    const imageRequest = JSON.stringify({
      bucket: BUCKET_NAME,
      key: url,
      edits: {
        resize: {
          width,
          height,
          fit: "cover",
        },
      },
    });

    const encoded = Buffer.from(imageRequest).toString("base64");
    return `${IMAGE_HANDLER}/${encoded}`;
  }, [imgKey]);

  return <Image source={{ uri }}  style= {{width, height, borderRadius}} />;
};
