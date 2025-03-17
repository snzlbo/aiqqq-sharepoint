import "./App.css";
import { useState } from "react";
import { generateImage } from "./backend/utils/imageApi.ts";
import { getChatAnswer } from "./backend/utils/chatApi.ts";
import {
  insertGeneration,
  deleteGeneration,
  updateGeneration,
  getGenerationById
} from "./backend/database/generation.ts";
import { insertBanner } from "./backend/database/banner.ts";
import { addPin, getPin } from "./backend/database/pin.ts";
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
      // Filter out empty keywords
      const validKeywords = keywords.filter((k) => k.trim() !== "");

      if (validKeywords.length === 0) {
        throw new Error("Please enter at least one keyword");
      }

      // Step 1: Create generation record
      setStatus("Creating generation record...");
      console.log("Creating generation with keywords:", validKeywords);
      const genId = await insertGeneration({ keywords: validKeywords });
      setGenerationId(genId);
      console.log("Generation created with ID:", genId);

      // Step 2: Generate ideas using ChatGPT
      setStatus("Generating creative ideas...");
      const systemPrompt = {
        role: "system",
        content: `You are a creative banner generator. You will generate banner ideas based on keywords.
        Always respond with valid JSON in the following format:
        {
          "ideas": [
            {
              "name": "Catchy tagline",
              "description": "Brief summary",
              "ideaPrompt": "Detailed concept",
              "imagePrompt": "Detailed image generation prompt",
              "score": "8"
            }
          ]
        }`
      };

      const userPrompt = {
        role: "user",
        content: `Generate 3 creative banner ideas using these keywords: ${validKeywords.join(
          ", "
        )}.
        Each idea should have a catchy name, description, detailed concept, image generation prompt, and relevance score (1-10).
        Make image prompts very detailed for best image generation results.`
      };

      const chatResponse = await getChatAnswer(
        JSON.stringify({
          systemPrompt: systemPrompt.content,
          userPrompt: userPrompt.content
        })
      );

      console.log("Received chat response:", chatResponse);

      let parsedIdeas;
      try {
        const parsedResponse = JSON.parse(chatResponse);
        if (!parsedResponse.ideas || !Array.isArray(parsedResponse.ideas)) {
          throw new Error("Invalid response format from AI");
        }
        parsedIdeas = parsedResponse.ideas;
        console.log("Successfully parsed ideas:", parsedIdeas);
      } catch (parseError) {
        console.error("Failed to parse chat response:", parseError);
        throw new Error(
          "Failed to parse AI response. Response was: " + chatResponse
        );
      }

      // Step 3: Generate images and store banners
      setStatus("Generating images and storing banners...");
      const banners = [];

      for (let i = 0; i < parsedIdeas.length; i++) {
        const idea = parsedIdeas[i];
        setStatus(`Processing idea ${i + 1} of ${parsedIdeas.length}...`);

        try {
          // Generate image
          console.log(`Generating image for idea ${i + 1}...`);
          console.log("Image prompt:", idea.imagePrompt);
          const imageBlob = await generateImage(idea.imagePrompt, "dall-e-3");

          // Store banner
          const bannerData = {
            generation_id: genId,
            name: idea.name,
            description: idea.description,
            idea_prompt: idea.ideaPrompt,
            image_prompt: idea.imagePrompt,
            score: idea.score.toString(),
            image_file: imageBlob
          };

          const bannerId = await insertBanner(bannerData);
          banners.push({ ...bannerData, id: bannerId });

          console.log(`Banner ${i + 1} stored successfully`);
        } catch (ideaError) {
          console.error(`Error processing idea ${i + 1}:`, ideaError);
          // Continue with other ideas even if one fails
        }
      }

      setGeneratedBanners(banners);
      setStatus("Generation completed successfully!");
    } catch (err) {
      console.error("Generation failed:", err);
      setError(err.message || "An unknown error occurred");
    } finally {
      setIsLoading(false);
    }
  };
  const handleGetGenerationByID = async (id) => {
    const res = await getGenerationById(id);
    return;
  };
  const handleDeleteGeneration = async (id) => {
    const res = await deleteGeneration(id);
    return;
  };
  const handleUpdateGeneration = async (id) => {
    const res = await updateGeneration(id);
  };
  const handleAddPinByBannerId = async (bannerId) => {
    const res = await addPin(bannerId);
  };
  const handleShowAllPinnedBanners = async () => {};
  const handleDeleteAllPinStatus = async () => {
    // this will delete banners from pin table
  };
  const handleDeletePinnedBannerById = async () => {
    // this will detete selected banner from pin table by id
  };

  return (
    <div className="App">
      <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
        <h1 style={{ marginBottom: "30px" }}>Banner Generator</h1>

        {/* Keyword Input Form */}
        <form onSubmit={handleGenerate} style={{ marginBottom: "30px" }}>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "15px" }}
          >
            {keywords.map((keyword, index) => (
              <div
                key={index}
                style={{ display: "flex", flexDirection: "column", gap: "5px" }}
              >
                <label style={{ fontWeight: "bold" }}>
                  Keyword {index + 1}:
                </label>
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
                  placeholder={`Enter keyword ${index + 1}`}
                />
              </div>
            ))}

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
                cursor: isLoading ? "not-allowed" : "pointer",
                marginTop: "10px"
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
                        src={URL.createObjectURL(banner.image_file)}
                        alt={banner.name}
                        style={{
                          width: "100%",
                          height: "auto",
                          borderRadius: "4px",
                          cursor: "pointer"
                        }}
                        onClick={() => {
                          const link = document.createElement("a");
                          link.href = URL.createObjectURL(banner.image_file);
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
                          link.href = URL.createObjectURL(banner.image_file);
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
