import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../api/axios";
import "./PublicProfile.css";

function PublicProfile({ onBack }) {
  const { username } = useParams();

  const [profile, setProfile] = useState(null);
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get(`/profiles/${username}`);

        setProfile(response.data.profile);
        setArtworks(response.data.artworks);
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Could not load this artist's profile.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [username]);

  if (loading) {
    return (
      <main className="public-profile-page loading-screen">
        <h1>Finding this little artist... ★</h1>
        <p>Just a moment! ♡</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="public-profile-page">
        <p className="profile-error">{error}</p>
        <button onClick={onBack}>Go back</button>
      </main>
    );
  }

  return (
    <main className="public-profile-page">
      <button onClick={onBack}>← Back</button>

      <section className="public-profile-header">
        {profile.profilePicture ? (
          <img
            src={
              profile.profilePicture.startsWith("/uploads/")
                ? `http://localhost:5001${profile.profilePicture}`
                : profile.profilePicture
            }
            alt={`${profile.username}'s profile`}
            className="profile-picture"
          />
        ) : (
          <div className="profile-picture">♡</div>
        )}

        <h1>@{profile.username}</h1>
        <p>{profile.bio || "This artist has no bio yet."}</p>
      </section>

      <section className="public-artworks">
        <h2>Artwork Gallery ♡</h2>

        {artworks.length === 0 ? (
          <p>This artist hasn't shared any artwork yet.</p>
        ) : (
          <div className="public-artwork-grid">
            {artworks.map((artwork) => (
              <article key={artwork._id}>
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

                <h3>{artwork.title}</h3>
                <p>{artwork.description}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default PublicProfile;
