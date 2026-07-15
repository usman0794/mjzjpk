import { useState, useRef } from "react";
import { defaultUserDetails } from "@/views/users/profile/model";

export function useAvatarUpload({ userDetails = defaultUserDetails } = {}) {
  const [currentAvatar, setCurrentAvatar] = useState(userDetails.avatar);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setSelectedImage(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleCancel = () => {
    setSelectedImage(null);
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSave = () => {
    setCurrentAvatar(selectedImage);
    setSelectedImage(null);
    setSelectedFile(null);
  };

  const openFilePicker = () => fileInputRef.current?.click();

  return {
    userDetails,
    currentAvatar,
    selectedImage,
    selectedFile,
    fileInputRef,
    handleImageChange,
    handleCancel,
    handleSave,
    openFilePicker,
  };
}
