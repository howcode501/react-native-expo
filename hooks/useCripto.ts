import { Buffer } from "buffer";
import { useCallback } from "react";

export const useCrypto = () => {
  // Encrypt function
  const encryptData = useCallback((data: number) => {
    try {
      return Buffer.from(data.toString()).toString("base64");
    } catch (error) {
      return null;
    }
  }, []);

  // Decrypt function
  const decryptData = (data: string) => {
    try {
      const decodedData = Buffer.from(data, "base64").toString("utf-8");
      return decodedData;
    } catch (error) {
      return null;
    }
  };

  return { encryptData, decryptData };
};
