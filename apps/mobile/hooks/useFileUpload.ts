import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";

interface UploadResult {
  storageId: Id<"_storage">;
  url: string;
  metadata: {
    name: string;
    size: number;
    mimeType: string;
    width?: number;
    height?: number;
  };
}

export function useFileUpload() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const generateUploadUrl = useMutation(api.files.generateUploadUrl);

  const uploadFile = async (
    uri: string,
    mimeType: string,
    fileName: string
  ): Promise<UploadResult | null> => {
    setUploading(true);
    setProgress(0);

    try {
      // Get file info
      const fileInfo = await FileSystem.getInfoAsync(uri);
      if (!fileInfo.exists) {
        throw new Error("File does not exist");
      }

      // Read file as base64
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Convert to blob
      const response = await fetch(`data:${mimeType};base64,${base64}`);
      const blob = await response.blob();

      // Get upload URL from Convex
      const uploadUrl = await generateUploadUrl();

      // Upload to Convex
      setProgress(50);
      const uploadResponse = await fetch(uploadUrl, {
        method: "POST",
        headers: {
          "Content-Type": mimeType,
        },
        body: blob,
      });

      if (!uploadResponse.ok) {
        throw new Error("Upload failed");
      }

      const { storageId } = await uploadResponse.json();
      setProgress(100);

      return {
        storageId,
        url: uri, // Temporary local URL, will be replaced with Convex URL
        metadata: {
          name: fileName,
          size: fileInfo.size || 0,
          mimeType,
        },
      };
    } catch (error) {
      console.error("Upload error:", error);
      return null;
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const pickImage = async (
    options?: ImagePicker.ImagePickerOptions
  ): Promise<UploadResult | null> => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
      ...options,
    });

    if (result.canceled || !result.assets[0]) {
      return null;
    }

    const asset = result.assets[0];
    const fileName = asset.uri.split("/").pop() || "image.jpg";
    const mimeType = asset.mimeType || "image/jpeg";

    const uploadResult = await uploadFile(asset.uri, mimeType, fileName);
    
    if (uploadResult) {
      uploadResult.metadata.width = asset.width;
      uploadResult.metadata.height = asset.height;
    }

    return uploadResult;
  };

  const takePhoto = async (): Promise<UploadResult | null> => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      return null;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
    });

    if (result.canceled || !result.assets[0]) {
      return null;
    }

    const asset = result.assets[0];
    const fileName = `photo_${Date.now()}.jpg`;
    const mimeType = "image/jpeg";

    const uploadResult = await uploadFile(asset.uri, mimeType, fileName);
    
    if (uploadResult) {
      uploadResult.metadata.width = asset.width;
      uploadResult.metadata.height = asset.height;
    }

    return uploadResult;
  };

  const pickDocument = async (): Promise<UploadResult | null> => {
    const result = await DocumentPicker.getDocumentAsync({
      type: "*/*",
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets[0]) {
      return null;
    }

    const asset = result.assets[0];
    const mimeType = asset.mimeType || "application/octet-stream";

    return await uploadFile(asset.uri, mimeType, asset.name);
  };

  return {
    uploading,
    progress,
    uploadFile,
    pickImage,
    takePhoto,
    pickDocument,
  };
}

