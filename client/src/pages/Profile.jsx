import { useEffect, useState } from "react";
import API from "../api/axios";
import "./Profile.css";

function Profile({ onBack }) {
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [profilePicture, setProfilePicture] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get("/profiles/me");

        setUsername(response.data.profile.username || "");
        setBio(response.data.profile.bio || "");
        setProfilePicture(response.data.profile.profilePicture || "");
      } catch (error) {
        setMessage("Could not load your profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // CHOOSE PROFILE PICTURE
  const handlePictureChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Please choose a PNG, JPG, or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage("Your image must be smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setMessage("");
  };

  // SAVE PROFILE AND UPLOAD PICTURE
  const handleSave = async (event) => {
    event.preventDefault();
    setMessage("");
    setUploading(true);

    try {
      // Upload picture if a new one was selected
      if (selectedFile) {
        const formData = new FormData();
        formData.append("profilePicture", selectedFile);

        const uploadResponse = await API.put(
          "/profiles/me/profile-picture",
          formData,
        );

        setProfilePicture(uploadResponse.data.profile.profilePicture);
        setSelectedFile(null);
        setPreview("");
      }

      // Save username and bio
      await API.put("/profiles/me", {
        username,
        bio,
      });

      setMessage("Profile saved successfully! 🎀");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not save your profile.",
      );
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <main className="profile-page loading-screen">
        <h1>Preparing your little art space... ★</h1>
        <p>Just a moment! ♡</p>
      </main>
    );
  }

  const pictureToShow =
    preview || (profilePicture ? `http://localhost:5001${profilePicture}` : "");

  return (
    <main className="profile-page">
      <button onClick={onBack}>← Back to Studio</button>

      <h1>My Artist Profile ♡</h1>

      {message && <p>{message}</p>}

      <form onSubmit={handleSave}>
        <label>Profile Picture</label>

        <div className="profile-picture-upload">
          {pictureToShow ? (
            <img
              src={pictureToShow}
              alt="Profile preview"
              className="profile-picture-preview"
            />
          ) : (
            <div className="profile-picture-placeholder">♡</div>
          )}

          <label htmlFor="profilePicture" className="picture-upload-button">
            Choose Picture ♡
          </label>

          <input
            id="profilePicture"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handlePictureChange}
            hidden
          />

          <p>PNG, JPG, or WEBP · Maximum 10 MB</p>
        </div>

        <label>Username</label>
        <input
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="Your artist username"
          required
        />

        <label>Bio</label>
        <textarea
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          placeholder="Tell everyone about yourself..."
        />

        <button type="submit" disabled={uploading}>
          {uploading ? "Saving..." : "Save Profile ♡"}
        </button>
      </form>
    </main>
  );
}

export default Profile;
