import "./App.css";
import { useState, useEffect } from "react";
import {
  deleteGeneration,
  listGenerations
} from "./backend/database/generation.ts";
import {
  addPin,
  deletePin,
  deleteAllPin,
  listPins
} from "./backend/database/pin.ts";
import { getBannersByGenerationId } from "./backend/database/banner.ts";
import {
  generateBanners,
  generateSameBanners,
  generateImageBanner
} from "./backend/services/generationService.ts";

function App() {
  const [keywords, setKeywords] = useState([
    "Artificial Hibernation",
    "Sustainability",
    "Wish to Express Individuality"
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [generationId, setGenerationId] = useState(null);
  const [generatedBanners, setGeneratedBanners] = useState([]);
  const [pinned, setPin] = useState(false);
  const [pinnedBanners, setPinnedBanners] = useState([]);
  const [generations, setGenerations] = useState([]);
  const [theme, setTheme] = useState("");
  const [imagePromptTemplate, setImagePromptTemplate] = useState("");
  const [ideaPrompt, setIdeaPrompt] = useState("");

  useEffect(() => {
    handleShowAllPinnedBanners();
    loadGenerations();
  }, []);
  const loadGenerations = async () => {
    try {
      setIsLoading(true);
      setError("");

      // Get all generations
      const generationsList = await listGenerations();

      // For each generation, load its banners
      const generationsWithBanners = await Promise.all(
        generationsList.map(async (generation) => {
          const banners = await getBannersByGenerationId(generation.id);
          return {
            ...generation,
            banners
          };
        })
      );

      setGenerations(generationsWithBanners);
    } catch (error) {
      console.error("Failed to load generations:", error);
      setError("Failed to load generations: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };
  const updateKeyword = (index, value) => {
    const newKeywords = [...keywords];
    newKeywords[index] = value;
    setKeywords(newKeywords);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setStatus("Starting generation process...");

    try {
      const validKeywords = keywords.filter((k) => k.trim() !== "");

      if (validKeywords.length < 3) {
        throw new Error("Please enter at least 3 keywords");
      }

      if (!theme.trim()) {
        throw new Error("Theme is required");
      }

      const result = await generateBanners({
        theme,
        keywords: validKeywords
      });

      setGenerationId(result.generationId);
      setGeneratedBanners(result.banners);
      setStatus("Generation completed successfully!");

      // Refresh generations list
      await loadGenerations();
    } catch (error) {
      console.error("Generation failed:", error);
      setError(error.message || "An unknown error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteGeneration = async (id) => {
    try {
      await deleteGeneration(id);
      setGenerations((prev) => prev.filter((gen) => gen.id !== id));
      setStatus("Generation deleted successfully!");
    } catch (error) {
      setError("Failed to delete generation: " + error.message);
    }
  };

  const handleAddPinByBannerId = async (bannerId) => {
    try {
      const pinId = await addPin(bannerId);
      setStatus("Banner pinned successfully!");
      setPin(true);
      await handleShowAllPinnedBanners();
    } catch (error) {
      setError("Failed to pin banner: " + error.message);
    }
  };

  const handleShowAllPinnedBanners = async () => {
    try {
      const pinnedBannersList = await listPins();
      setPinnedBanners(pinnedBannersList);
    } catch (error) {
      setError("Failed to load pinned banners: " + error.message);
    }
  };

  const handleDeleteAllPinStatus = async () => {
    try {
      await deleteAllPin();
      setPinnedBanners([]);
      setStatus("All pins cleared successfully!");
    } catch (error) {
      setError("Failed to clear pins: " + error.message);
    }
  };

  const handleUpdatePin = async (bannerId) => {
    try {
      const existingPin = pinnedBanners.find(
        (banner) => banner.id === bannerId
      );

      if (existingPin) {
        await deletePin(existingPin.pin_id);
        setPinnedBanners((prev) => prev.filter((b) => b.id !== bannerId));
        setStatus("Banner unpinned successfully!");
      } else {
        await handleAddPinByBannerId(bannerId);
      }
    } catch (error) {
      setError("Failed to update pin status: " + error.message);
    }
  };
  const handleGenerateSameBanners = async (generationId) => {
    try {
      setIsLoading(true);
      setError("");
      setStatus("Generating new banners with same conditions...");

      await generateSameBanners(generationId);

      // Update the generations list with the new generation
      await loadGenerations();

      setStatus("New banners generated successfully!");
    } catch (error) {
      console.error("Failed to generate same banners:", error);
      setError(error.message || "Failed to generate new banners");
    } finally {
      setIsLoading(false);
    }
  };
  const handleGenerateImageBanner = async (bannerId) => {
    try {
      setIsLoading(true);
      setError("");
      setStatus("Generating image banner...");

      await generateImageBanner(bannerId);

      // Refresh the generations list to show new image
      await loadGenerations();

      setStatus("Image generated successfully!");
    } catch (error) {
      console.error("Failed to generate image banner:", error);
      setError(error.message || "Failed to generate image banner");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="App">
      <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
        <h1 style={{ marginBottom: "30px" }}>Idea Generator</h1>

        {/* Keyword Input Form */}
        <form onSubmit={handleGenerate} style={{ marginBottom: "30px" }}>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "15px" }}
          >
            <div>
              <label style={{ fontWeight: "bold" }}>Theme:</label>
              <input
                type="text"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                disabled={isLoading}
                style={{
                  padding: "8px",
                  fontSize: "16px",
                  width: "100%",
                  borderRadius: "4px",
                  border: "1px solid #ccc"
                }}
                placeholder="Enter theme"
              />
            </div>

            <div>
              <label style={{ fontWeight: "bold" }}>
                Keywords (minimum 3):
              </label>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                {keywords.map((keyword, index) => (
                  <div
                    key={index}
                    style={{ display: "flex", alignItems: "center" }}
                  >
                    <input
                      type="text"
                      value={keyword}
                      onChange={(e) => updateKeyword(index, e.target.value)}
                      disabled={isLoading}
                      style={{
                        padding: "8px",
                        fontSize: "16px",
                        borderRadius: "4px",
                        border: "1px solid #ccc"
                      }}
                      placeholder={`Keyword ${index + 1}`}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setKeywords((prev) =>
                          prev.filter((_, i) => i !== index)
                        )
                      }
                      style={{
                        marginLeft: "5px",
                        padding: "4px 8px",
                        backgroundColor: "#dc3545",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer"
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              style={{
                padding: "12px",
                fontSize: "16px",
                backgroundColor: isLoading ? "#ccc" : "#007bff",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: isLoading ? "not-allowed" : "pointer"
              }}
            >
              {isLoading ? "Generating..." : "Generate"}
            </button>
          </div>
        </form>

        {/* Status and Error Messages */}
        {status && (
          <div
            style={{
              padding: "15px",
              marginBottom: "20px",
              backgroundColor: "#e3f2fd",
              borderRadius: "4px",
              color: "#1565c0"
            }}
          >
            {status}
          </div>
        )}

        {error && (
          <div
            style={{
              padding: "15px",
              marginBottom: "20px",
              backgroundColor: "#ffebee",
              borderRadius: "4px",
              color: "#c62828"
            }}
          >
            {error}
          </div>
        )}

        {/* All Generations Section */}
        <div style={{ marginTop: "30px" }}>
          <h2>All Generations</h2>
          {generations.map((generation) => (
            <div
              key={generation.id}
              style={{
                marginBottom: "40px",
                padding: "20px",
                border: "1px solid #ddd",
                borderRadius: "8px",
                backgroundColor: "#fff"
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px"
                }}
              >
                <h3>Theme: {generation.theme}</h3>
                <div>
                  <h3 style={{ margin: 0 }}>
                    Keywords: {generation.keywords.join(", ")}
                  </h3>
                  <p style={{ margin: "5px 0 0 0", color: "#666" }}>
                    Created:{" "}
                    {new Date(generation.created_date).toLocaleString()}
                  </p>
                </div>
                <div>
                  <button
                    onClick={() => handleGenerateSameBanners(generation.id)}
                    disabled={isLoading}
                    style={{
                      padding: "8px 16px",
                      backgroundColor: isLoading ? "#ccc" : "#1976d2",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: isLoading ? "not-allowed" : "pointer",
                      marginLeft: "10px"
                    }}
                  >
                    {isLoading
                      ? "Generating..."
                      : "Generate under the same conditions"}
                  </button>
                </div>

                <div>
                  <button
                    onClick={() => handleDeleteGeneration(generation.id)}
                    style={{
                      padding: "8px 16px",
                      backgroundColor: "#dc3545",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                      marginLeft: "10px"
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gap: "20px",
                  gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))"
                }}
              >
                {generation.banners.map((banner) => (
                  <div
                    key={banner.id}
                    style={{
                      padding: "15px",
                      border: "1px solid #eee",
                      borderRadius: "8px",
                      backgroundColor: "#f8f9fa"
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "10px"
                      }}
                    >
                      <h4 style={{ margin: 0 }}>{banner.name}</h4>
                      <button
                        onClick={() => handleUpdatePin(banner.id)}
                        style={{
                          padding: "4px 8px",
                          backgroundColor: pinnedBanners.some(
                            (b) => b.id === banner.id
                          )
                            ? "#dc3545"
                            : "#28a745",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer"
                        }}
                      >
                        {pinnedBanners.some((b) => b.id === banner.id)
                          ? "Unpin"
                          : "Pin"}
                      </button>
                    </div>

                    <p>{banner.description}</p>
                    <p>
                      <strong>Score:</strong> {banner.score}
                    </p>

                    {banner.image_file ? (
                      <div style={{ position: "relative" }}>
                        <img
                          src={URL.createObjectURL(banner.image_file)}
                          alt={banner.name}
                          style={{
                            width: "100%",
                            height: "auto",
                            borderRadius: "4px"
                          }}
                        />
                      </div>
                    ) : (
                      <button
                        onClick={() => handleGenerateImageBanner(banner.id)}
                        style={{
                          padding: "8px 16px",
                          backgroundColor: "#28a745",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer"
                        }}
                      >
                        Generate image
                      </button>
                    )}
                    <button
                      onClick={() => handleGenerateImageBanner(banner.id)}
                      style={{
                        padding: "8px 16px",
                        backgroundColor: "#28a745",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer"
                      }}
                    >
                      Generate image
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Pinned Banners Section */}
        <div style={{ marginTop: "30px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px"
            }}
          >
            <h2>Pinned Banners</h2>
            <button
              onClick={handleDeleteAllPinStatus}
              style={{
                padding: "8px 16px",
                backgroundColor: "#dc3545",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer"
              }}
            >
              Clear All Pins
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gap: "20px",
              gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))"
            }}
          >
            {pinnedBanners.map((banner) => (
              <div
                key={banner.id}
                style={{
                  padding: "20px",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  backgroundColor: "#f8f9fa"
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "15px"
                  }}
                >
                  <h3 style={{ margin: 0 }}>{banner.name}</h3>
                  <button
                    onClick={() => handleUpdatePin(banner.id)}
                    style={{
                      padding: "4px 8px",
                      backgroundColor: "#dc3545",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}
                  >
                    Unpin
                  </button>
                </div>

                <p>{banner.description}</p>

                {banner.image_file && (
                  <img
                    src={URL.createObjectURL(
                      banner.image_file instanceof Blob
                        ? banner.image_file
                        : new Blob([banner.image_file], { type: "image/png" })
                    )}
                    alt={banner.name}
                    style={{
                      width: "100%",
                      height: "auto",
                      borderRadius: "4px",
                      marginTop: "10px"
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Generated Banners Display */}
        {generatedBanners.length > 0 && (
          <div>
            <h2 style={{ marginBottom: "20px" }}>Generated Banners</h2>
            <div
              style={{
                display: "grid",
                gap: "20px",
                gridTemplateColumns: "repeat(3, 1fr)",
                width: "100%"
              }}
            >
              {generatedBanners.map((banner, index) => (
                <div
                  key={index}
                  style={{
                    padding: "20px",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    backgroundColor: "#f8f9fa",
                    display: "flex",
                    flexDirection: "column",
                    gap: "15px"
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center"
                    }}
                  >
                    <h3 style={{ margin: 0, fontSize: "1.2em" }}>
                      {banner.name}
                    </h3>
                    <span
                      style={{
                        padding: "4px 8px",
                        backgroundColor: "#e3f2fd",
                        borderRadius: "4px",
                        fontSize: "0.9em",
                        color: "#1565c0"
                      }}
                    >
                      Score: {banner.score}
                    </span>
                    <button
                      onClick={() => handleUpdatePin(banner.id)}
                      style={{
                        padding: "4px 8px",
                        backgroundColor: pinnedBanners.some(
                          (b) => b.id === banner.id
                        )
                          ? "#dc3545"
                          : "green",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        color: "white"
                      }}
                    >
                      {pinnedBanners.some((b) => b.id === banner.id)
                        ? "Unpin"
                        : "Pin"}
                    </button>
                  </div>

                  <p style={{ margin: 0, color: "#666" }}>
                    <strong>Description:</strong> {banner.description}
                  </p>

                  <div
                    style={{
                      backgroundColor: "#fff",
                      padding: "10px",
                      borderRadius: "4px",
                      border: "1px solid #eee"
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "8px"
                      }}
                    >
                      <strong>Idea Prompt:</strong>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(banner.idea_prompt);
                          setStatus("Idea prompt copied to clipboard!");
                          setTimeout(() => setStatus(""), 2000);
                        }}
                        style={{
                          padding: "4px 8px",
                          backgroundColor: "#e3f2fd",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          color: "#1565c0"
                        }}
                      >
                        Copy
                      </button>
                    </div>
                    <p style={{ margin: 0, fontSize: "0.9em", color: "#666" }}>
                      {banner.idea_prompt}
                    </p>
                  </div>

                  <div
                    style={{
                      backgroundColor: "#fff",
                      padding: "10px",
                      borderRadius: "4px",
                      border: "1px solid #eee"
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "8px"
                      }}
                    >
                      <strong>Image Prompt:</strong>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(banner.image_prompt);
                          setStatus("Image prompt copied to clipboard!");
                          setTimeout(() => setStatus(""), 2000);
                        }}
                        style={{
                          padding: "4px 8px",
                          backgroundColor: "#e3f2fd",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          color: "#1565c0"
                        }}
                      >
                        Copy
                      </button>
                    </div>
                    <p style={{ margin: 0, fontSize: "0.9em", color: "#666" }}>
                      {banner.image_prompt}
                    </p>
                  </div>

                  {banner.image_file && (
                    <div style={{ position: "relative" }}>
                      <img
                        src={URL.createObjectURL(
                          banner.image_file instanceof Blob
                            ? banner.image_file
                            : new Blob([banner.image_file], {
                                type: "image/png"
                              })
                        )}
                        alt={banner.name}
                        style={{
                          width: "100%",
                          height: "auto",
                          borderRadius: "4px",
                          cursor: "pointer"
                        }}
                        onClick={() => {
                          const link = document.createElement("a");
                          link.href = URL.createObjectURL(
                            banner.image_file instanceof Blob
                              ? banner.image_file
                              : new Blob([banner.image_file], {
                                  type: "image/png"
                                })
                          );
                          link.download = `banner-${index + 1}.png`;
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                          setStatus("Image downloaded!");
                          setTimeout(() => setStatus(""), 2000);
                        }}
                      />
                      <button
                        onClick={() => {
                          const link = document.createElement("a");
                          link.href = URL.createObjectURL(
                            banner.image_file instanceof Blob
                              ? banner.image_file
                              : new Blob([banner.image_file], {
                                  type: "image/png"
                                })
                          );
                          link.download = `banner-${index + 1}.png`;
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                          setStatus("Image downloaded!");
                          setTimeout(() => setStatus(""), 2000);
                        }}
                        style={{
                          position: "absolute",
                          top: "10px",
                          right: "10px",
                          padding: "6px 12px",
                          backgroundColor: "rgba(255, 255, 255, 0.9)",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          color: "#1565c0",
                          boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
                        }}
                      >
                        Download
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
