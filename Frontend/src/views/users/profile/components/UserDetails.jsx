import React from "react";
import PropTypes from "prop-types";
import {
  Card,
  CardHeader,
  Button,
  ListGroup,
  ListGroupItem
} from "shards-react";
import { useDispatch } from "react-redux";
import { uploadAvatarAsync } from "@/store/slices/authSlice";
import { defaultUserDetails } from "@/views/users/profile/model";
import { useAvatarUpload } from "@/store/hooks/useAvatarUpload";
import { useAuth } from "@/store/hooks/useAuth";

const UserDetails = ({ userDetails = defaultUserDetails }) => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const displayUser = { ...userDetails, ...user };
  const [uploadSuccess, setUploadSuccess] = React.useState(false);
  const [uploadError, setUploadError] = React.useState(null);
  const [imageLoadFailed, setImageLoadFailed] = React.useState(false);

  const {
    currentAvatar,
    selectedImage,
    selectedFile,
    fileInputRef,
    handleImageChange,
    handleCancel,
    handleSave,
    openFilePicker
  } = useAvatarUpload({ userDetails: displayUser });

  const handleSaveAvatar = async () => {
    if (selectedFile) {
      const formData = new FormData();
      formData.append("avatar", selectedFile);
      try {
        await dispatch(uploadAvatarAsync(formData)).unwrap();
        handleSave();
        setUploadError(null);
        setUploadSuccess(true);
        setTimeout(() => setUploadSuccess(false), 5000);
      } catch (err) {
        setUploadSuccess(false);
        setUploadError(err || "Failed to upload avatar. Max size is 5MB.");
      }
    }
  };

  const displayName = displayUser.fullName || displayUser.name || "User";
  const displayUsername = displayUser.username ? `@${displayUser.username}` : "";
  const avatarSrc = selectedImage || displayUser.avatar || currentAvatar;

  // Reset the "failed to load" flag whenever the source actually changes
  // (e.g. after a fresh upload), so a new URL always gets a fresh attempt.
  React.useEffect(() => {
    setImageLoadFailed(false);
  }, [avatarSrc]);

  const getInitials = (name) => {
    if (!name) return "U";
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <Card small className="mb-4">
      <CardHeader className="border-bottom text-center p-0">
        <div className="user-profile__cover"></div>
        <div className="mb-3 mx-auto user-profile__avatar-wrap d-flex justify-content-center">
          {avatarSrc && !imageLoadFailed ? (
            <img
              className="rounded-circle user-profile__avatar"
              src={avatarSrc}
              alt={displayName}
              onError={() => setImageLoadFailed(true)}
            />
          ) : (
            <div className="rounded-circle user-profile__avatar user-profile__avatar-fallback">
              {getInitials(displayName)}
            </div>
          )}
        </div>
        <h4 className="mb-0">{displayName}</h4>
        {displayUsername && <span className="text-muted d-block mb-2">{displayUsername}</span>}
        {displayUser.description && <p className="text-muted d-block mb-3 px-3">{displayUser.description}</p>}

        <div className="px-3">
          {uploadSuccess && (
            <div className="alert alert-success d-flex align-items-center mb-3 rounded" role="alert" style={{ fontSize: '13px', padding: '8px 12px' }}>
              <i className="material-icons mr-2" style={{ fontSize: '18px' }}>check_circle</i>
              <span>Profile picture updated!</span>
            </div>
          )}
          {uploadError && (
            <div className="alert alert-danger d-flex align-items-center mb-3 rounded" role="alert" style={{ fontSize: '13px', padding: '8px 12px' }}>
              <i className="material-icons mr-2" style={{ fontSize: '18px' }}>error</i>
              <span>{uploadError}</span>
            </div>
          )}
        </div>

        <div className="mb-3">
          <input
            type="file"
            accept="image/*"
            className="user-profile__file-input"
            ref={fileInputRef}
            onChange={handleImageChange}
          />
          {!selectedImage ? (
            <Button pill outline theme="primary" size="sm" onClick={openFilePicker}>
              <i className="material-icons mr-1 user-profile__action-icon">photo_camera</i> Change Pic
            </Button>
          ) : (
            <>
              <Button pill outline theme="danger" size="sm" className="mr-2" onClick={handleCancel}>
                <i className="material-icons mr-1 user-profile__action-icon">remove</i> Cancel
              </Button>
              <Button pill outline theme="primary" size="sm" onClick={handleSaveAvatar}>
                <i className="material-icons mr-1 user-profile__action-icon">save</i> Save
              </Button>
            </>
          )}
        </div>
      </CardHeader>
      <ListGroup flush>
        <ListGroupItem className="p-3"></ListGroupItem>
      </ListGroup>
    </Card>
  );
};

UserDetails.propTypes = {
  /**
   * The user details object.
   */
  userDetails: PropTypes.object
};

export default UserDetails;


