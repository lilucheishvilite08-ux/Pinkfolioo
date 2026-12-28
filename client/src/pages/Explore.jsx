import { useEffect, useState } from "react";
import API from "../api/axios";
import "./Explore.css";

function Explore({ onBack, onOpenArtist }) {
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [starredArtworkIds, setStarredArtworkIds] = useState([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedLibrary, setSelectedLibrary] = useState("All");

  const libraries = [
    "All",
    ...new Set(artworks.map((artwork) => artwork.library)),
  ];
  const handleStar = async (artworkId) => {
    const alreadyStarred = starredArtworkIds.includes(artworkId);

    try {
      if (alreadyStarred) {
        await API.delete(`/stars/${artworkId}`);

        setStarredArtworkIds((previous) =>
          previous.filter((id) => id !== artworkId),
        );

        setArtworks((previous) =>
          previous.map((artwork) =>
            artwork._id === artworkId
              ? { ...artwork, starCount: Math.max(0, artwork.starCount - 1) }
              : artwork,
          ),
        );
      } else {
        await API.post(`/stars/${artworkId}`);

        setStarredArtworkIds((previous) => [...previous, artworkId]);

        setArtworks((previous) =>
          previous.map((artwork) =>
            artwork._id === artworkId
              ? { ...artwork, starCount: artwork.starCount + 1 }
              : artwork,
          ),
        );
      }
    } catch (error) {
      console.error("Could not update star:", error);
    }
  };

  const filteredArtworks = artworks.filter((artwork) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      artwork.title.toLowerCase().includes(searchText) ||
      artwork.description.toLowerCase().includes(searchText) ||
      artwork.createdBy?.username?.toLowerCase().includes(searchText);

    const matchesLibrary =
      selectedLibrary === "All" || artwork.library === selectedLibrary;

    return matchesSearch && matchesLibrary;
  });

  useEffect(() => {
    const fetchMyStars = async () => {
      try {
        const response = await API.get("/stars/mine");
        setStarredArtworkIds(response.data.starredArtworkIds);
      } catch (error) {
        console.error("Could not load your stars:", error);
      }
    };
    const fetchArtworks = async () => {
      try {
        const response = await API.get("/artworks/explore");
        setArtworks(response.data.artworks);
      } catch (error) {
        setError("Could not load public artwork.");
        console.error("Explore error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchArtworks();
    fetchMyStars();
  }, []);
  if (loading) {
    return (
      <main className="explore-page loading-screen">
        <h1>Gathering little masterpieces... ★</h1>
        <p>Please wait a moment! ♡</p>
      </main>
    );
  }
  if (error) {
    return <p>{error}</p>;
  }

  return (
    <main className="explore-page">
      <button className="explore-back-button" onClick={onBack}>
        ← Back to Studio
      </button>
      <h1>Explore ★</h1>
      <p>Discover artwork from the Pinkfolio community.</p>
      <input
        type="text"
        placeholder="Search artwork or artists..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <select
        value={selectedLibrary}
        onChange={(event) => setSelectedLibrary(event.target.value)}
      >
        {libraries.map((library) => (
          <option key={library} value={library}>
            {library}
          </option>
        ))}
      </select>

      {filteredArtworks.length === 0 ? (
        <p>No artwork found. Try another search! ♡</p>
      ) : (
        <div className="explore-grid">
          {filteredArtworks.map((artwork) => (
            <article className="explore-card" key={artwork._id}>
              {artwork.imageUrl && (
                <img
                  src={
                    artwork.imageUrl.startsWith("/uploads/")
                      ? `http://localhost:5001${artwork.imageUrl}`
                      : artwork.imageUrl
                  }
                  alt={artwork.title}
                />
              )}

              <button
                className="star-button"
                onClick={() => handleStar(artwork._id)}
              >
                {starredArtworkIds.includes(artwork._id) ? "★" : "☆"}{" "}
                {artwork.starCount || 0} stars
              </button>
              {artwork.createdBy && (
                <button
                  onClick={() => onOpenArtist(artwork.createdBy.username)}
                >
                  ♡ @{artwork.createdBy.username}
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default Explore;
