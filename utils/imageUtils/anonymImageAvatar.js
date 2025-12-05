import { Image, StyleSheet } from "react-native";
import React from "react";
import { anonymousImages } from "../../images/imagesAnonymousUsers";
import { getAnonymousImage } from "../dateUtils";
import { rs } from "../../styles/responsiveSize";

export const AnonymImageAvatar = ({ created_date }) => {
  return (
    <Image
      style={styles.imgUser}
      source={anonymousImages[getAnonymousImage(created_date)]}
    />
  );
};

const styles = StyleSheet.create({
  imgUser: {
    width: rs(40),
    height: rs(40),
    borderRadius: 20,
  },
});
