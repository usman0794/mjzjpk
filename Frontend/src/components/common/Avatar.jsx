import React from "react";
import PropTypes from "prop-types";

/**
 * Avatar
 * ---------------------------------------------------------------------------
 * A single, reusable avatar component used anywhere a user's profile image
 * is shown (navbars, sidebars, user lists, profile pages, discussion feeds).
 *
 * Guarantees, regardless of image state (missing / empty / 404 / invalid
 * provider URL / slow load / load error):
 *   - The container is a FIXED width/height square — it never shrinks or
 *     shifts surrounding layout.
 *   - The visible shape is always a perfect circle (border-radius: 50%).
 *   - object-fit: cover, so real images never stretch or distort.
 *   - A circular initials/icon placeholder is shown whenever there is no
 *     usable image, and is swapped in automatically via onError if a
 *     provided URL fails to load for any reason.
 *
 * size is a number (px). Pass it explicitly everywhere so every usage in
 * the app gets identical, predictable behavior instead of ad-hoc CSS.
 */
const Avatar = ({ src, name = "User", size = 40, className = "", imgClassName = "" }) => {
  const [failed, setFailed] = React.useState(false);

  // Reset failure state whenever the source itself changes, so a fresh URL
  // (e.g. right after a new upload) always gets its own load attempt.
  React.useEffect(() => {
    setFailed(false);
  }, [src]);

  const getInitials = (fullName) => {
    if (!fullName) return "U";
    const parts = fullName.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return fullName.substring(0, 2).toUpperCase();
  };

  const hasUsableSrc = Boolean(src) && !failed;

  const containerStyle = {
    width: size,
    height: size,
    minWidth: size,
    minHeight: size,
    borderRadius: "50%",
    overflow: "hidden",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    verticalAlign: "middle",
  };

  if (hasUsableSrc) {
    return (
      <span className={`app-avatar ${className}`} style={containerStyle}>
        <img
          src={src}
          alt={name}
          onError={() => setFailed(true)}
          className={imgClassName}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            borderRadius: "50%",
            display: "block",
          }}
        />
      </span>
    );
  }

  return (
    <span
      className={`app-avatar app-avatar--fallback ${className}`}
      style={{
        ...containerStyle,
        backgroundColor: "#f1f5f9",
        color: "#007bff",
        fontWeight: 700,
        textTransform: "uppercase",
        fontSize: Math.max(11, Math.round(size * 0.38)),
      }}
    >
      {getInitials(name)}
    </span>
  );
};

Avatar.propTypes = {
  src: PropTypes.string,
  name: PropTypes.string,
  size: PropTypes.number,
  className: PropTypes.string,
  imgClassName: PropTypes.string,
};

export default Avatar;
