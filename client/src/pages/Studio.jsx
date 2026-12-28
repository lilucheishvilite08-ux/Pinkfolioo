import { useEffect, useState } from "react";
import API from "../api/axios";
import "./Studio.css";

function Studio({ onLogout, onOpenProfile, onOpenExplore }) {
  const [artworks, setArtworks] = useState([]);
  const [libraries, setLibraries] = useState([]);
  const [newLibraryName, setNewLibraryName] = useState("");
  const [selectedLibrary, setSelectedLibrary] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form information
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [library, setLibrary] = useState("Unsorted");
  const [visibility, setVisibility] = useState("private");
  // Remember which artwork we're currently editing
  const [editingId, setEditingId] = useState(null);

  // GET ARTWORK
  useEffect(() => {
    const fetchArtworks = async () => {
      try {
        const response = await API.get("/artworks");
        setArtworks(response.data.artworks);
      } catch (error) {
        console.error("Could not load artworks:", error);
        setError(
          error.response?.data?.message || "Could not load your artworks.",
        );
      } finally {
        setLoading(false);
      }
    };

    const fetchLibraries = async () => {
      try {
        const response = await API.get("/libraries");
        setLibraries(response.data.libraries);
      } catch (error) {
        console.error("Could not load libraries:", error);
      }
    };

    fetchArtworks();
    fetchLibraries();
  }, []);

  // CREATE ARTWORK
  const handleCreateArtwork = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    try {
      const formData = new FormData();

      formData.append("title", title);
      formData.append("description", description);
      formData.append("library", library);
      formData.append("visibility", visibility);

      if (imageFile) {
        formData.append("image", imageFile);
      }

      const response = await API.post("/artworks", formData);
      // Add the new artwork to our gallery
      setArtworks((previousArtworks) => [
        response.data.artwork,
        ...previousArtworks,
      ]);

      // Clear the form
      setTitle("");
      setDescription("");
      setImageUrl("");
      setImageFile(null);
      setLibrary("Unsorted");
      setVisibility("private");

      setSuccess("Artwork added successfully! 🎀");
    } catch (error) {
      console.error("Could not create artwork:", error);

      setError(
        error.response?.data?.message || "Could not create your artwork.",
      );
    }
  };

  // EDIT ARTWORK
  const handleEditArtwork = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    try {
      const response = await API.put(`/artworks/${editingId}`, {
        title,
        description,
        imageUrl,
        library,
        visibility,
      });

      setArtworks((previousArtworks) =>
        previousArtworks.map((artwork) =>
          artwork._id === editingId ? response.data.artwork : artwork,
        ),
      );

      setEditingId(null);
      setTitle("");
      setDescription("");
      setImageUrl("");
      setLibrary("Unsorted");
      setVisibility("private");

      setSuccess("Artwork updated successfully! 🎀");
    } catch (error) {
      console.error("Could not update artwork:", error);

      setError(
        error.response?.data?.message || "Could not update your artwork.",
      );
    }
  };

  // DELETE ARTWORK
  const handleDeleteArtwork = async (artworkId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this artwork?",
    );

    if (!confirmed) return;

    try {
      await API.delete(`/artworks/${artworkId}`);

      setArtworks((previousArtworks) =>
        previousArtworks.filter((artwork) => artwork._id !== artworkId),
      );

      setSuccess("Artwork deleted successfully! 🎀");
    } catch (error) {
      console.error("Could not delete artwork:", error);
      setError(error.response?.data?.message || "Could not delete artwork.");
    }
  };
  // CREATE LIBRARY
  const handleCreateLibrary = async (event) => {
    event.preventDefault();

    if (!newLibraryName.trim()) return;

    setError("");
    setSuccess("");

    try {
      const response = await API.post("/libraries", {
        name: newLibraryName,
      });

      setLibraries((previousLibraries) => [
        ...previousLibraries,
        response.data.library,
      ]);

      setNewLibraryName("");
      setSuccess("New library created! 🎀");
    } catch (error) {
      console.error("Could not create library:", error);

      setError(error.response?.data?.message || "Could not create library.");
    }
  };
  // FILTER ARTWORKS
  const filteredArtworks = artworks.filter((artwork) => {
    return selectedLibrary === "All" || artwork.library === selectedLibrary;
  });

  return (
    <main className="studio-page">
      {/* SIDEBAR */}
      <aside className="studio-sidebar">
        <h2 className="sidebar-logo">♡ Pinkfolio</h2>

        <nav className="sidebar-nav">
          <button className="nav-button active">✿ My Studio</button>
          <button className="nav-button" onClick={onOpenExplore}>
            ⌕ Explore
          </button>
          <button className="nav-button" onClick={onOpenProfile}>
            ♡ My Profile
          </button>
        </nav>

        <div className="sidebar-libraries">
          <h3>MY LIBRARIES</h3>
          <form className="create-library-form" onSubmit={handleCreateLibrary}>
            <input
              type="text"
              placeholder="New library name..."
              value={newLibraryName}
              onChange={(event) => setNewLibraryName(event.target.value)}
            />

            <button type="submit" title="Create library">
              +
            </button>
          </form>
          <button
            className={`library-button ${selectedLibrary === "All" ? "selected" : ""}`}
            onClick={() => setSelectedLibrary("All")}
          >
            <span>♡</span>
            All artworks
          </button>

          {libraries.map((library) => (
            <button
              className={`library-button ${selectedLibrary === library.name ? "selected" : ""}`}
              key={library._id}
              onClick={() => setSelectedLibrary(library.name)}
            >
              <span>♡</span>
              {library.name}
            </button>
          ))}
        </div>

        <button className="logout-button" onClick={onLogout}>
          Log out ↗
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <section className="studio-content">
        <h1 className="studio-title">My Studio 🎀</h1>
        <p className="studio-subtitle">Your personal art collection.</p>

        <h2>{editingId ? "Edit artwork" : "Add new artwork"}</h2>

        <form
          className="artwork-form"
          onSubmit={editingId ? handleEditArtwork : handleCreateArtwork}
        >
          <div>
            <label htmlFor="title">Artwork title</label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="imageUrl">Image</label>
            <input
              type="file"
              accept="image/png, image/jpeg, image/webp"
              onChange={(event) => {
                setImageFile(event.target.files[0] || null);
              }}
            />
          </div>

          <div>
            <label htmlFor="library">Library</label>
            <select
              id="library"
              value={library}
              onChange={(event) => setLibrary(event.target.value)}
            >
              <option value="Unsorted">Unsorted</option>
              <option value="Sketches">Sketches</option>
              <option value="Realism">Realism</option>
              <option value="Cartoon">Cartoon</option>
              <option value="Pixel Art">Pixel Art</option>
            </select>
          </div>

          <div>
            <label htmlFor="visibility">Visibility</label>
            <select
              id="visibility"
              value={visibility}
              onChange={(event) => setVisibility(event.target.value)}
            >
              <option value="private">Private</option>
              <option value="public">Public</option>
            </select>
          </div>

          <button type="submit">
            {editingId ? "Save changes" : "Add artwork"}
          </button>
        </form>

        {success && <p>{success}</p>}
        {error && <p>{error}</p>}

        <div className="gallery-heading">
          <div>
            <h2 className="artwork-subtitle">My little gallery ♡</h2>
            <p className="gallery-description">
              A collection of your creative moments.
            </p>
          </div>

          <span className="artwork-count">{artworks.length} artworks</span>
        </div>

        {loading && <p>Loading your artwork...</p>}
        {!loading && !error && filteredArtworks.length === 0 && (
          <p>
            {selectedLibrary === "All"
              ? "You haven't added any artwork yet!"
              : `No artwork in ${selectedLibrary} yet!`}
          </p>
        )}

        <div className="artwork-grid">
          {filteredArtworks.map((artwork) => (
            <article className="artwork-card" key={artwork._id}>
              <h3>{artwork.title}</h3>
              <p>{artwork.description}</p>
              <p>Library: {artwork.library}</p>
              <p>Visibility: {artwork.visibility}</p>
              {artwork.imageUrl ? (
                <img
                  className="artwork-preview"
                  src={
                    artwork.imageUrl.startsWith("/uploads/")
                      ? `http://localhost:5001${artwork.imageUrl}`
                      : artwork.imageUrl
                  }
                  alt={artwork.title}
                />
              ) : (
                <div className="artwork-placeholder">
                  ♡<span>No image added</span>
                </div>
              )}

              <button
                onClick={() => {
                  setEditingId(artwork._id);
                  setTitle(artwork.title);
                  setDescription(artwork.description);
                  setImageUrl(artwork.imageUrl || "");
                  setLibrary(artwork.library);
                  setVisibility(artwork.visibility);
                  setSuccess("");
                  setError("");
                }}
              >
                Edit
              </button>

              <button onClick={() => handleDeleteArtwork(artwork._id)}>
                Delete
              </button>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
export default Studio;
