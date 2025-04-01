import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  updateLastDataIdeaModel as setIdeaModel,
  updateLastDataLanguage as setLanguage,
  updateLastDataImageModel as setImageModel,
  updateLastDataIdeaPrompt as setIdeaPrompt,
  updateLastDataImagePrompt as setImagePrompt,
  addPromptTemplate,
  test_data
} from "./backend/database/prompt.ts";

export function Expert() {
  const navigate = useNavigate();
  const [selectedImageModel, setSelectedImageModel] = useState("");
  const [selectedIdeaModel, setSelectedIdeaModel] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [selectedIdeaPrompt, setSelectedIdeaPrompt] = useState(
    test_data.idea_prompt
  );
  const [selectedImagePrompt, setSelectedImagePrompt] = useState(
    test_data.image_prompt
  );

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "stretch",
        height: "100vh",
        padding: "20px",
        gap: "20px",
        backgroundColor: "#f4f4f4"
      }}
    >
      {/* Left Side: Select Inputs & Back Button */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: "20px",
          padding: "20px",
          backgroundColor: "#ffffff",
          borderRadius: "10px",
          boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.1)"
        }}
      >
        <button
          onClick={() => navigate("/")}
          style={{
            padding: "10px 15px",
            backgroundColor: "#ff4d4d",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: "bold"
          }}
        >
          ⬅ Back
        </button>

        <select
          style={{
            padding: "10px",
            borderRadius: "6px",
            border: "2px solid #007bff"
          }}
          value={selectedLanguage}
          onChange={(e) => setSelectedLanguage(e.target.value)}
        >
          <option value="">Select Language</option>
          <option value="English">English</option>
          <option value="Japanese">Japanese</option>
        </select>
        <button
          style={{
            padding: "12px",
            margin: "5px",
            fontSize: "16px",
            backgroundColor: "#28a745",
            color: "white",
            border: "none",
            borderRadius: "4px"
          }}
          onClick={() => setLanguage({ language: selectedLanguage })}
        >
          Set Language
        </button>

        <select
          style={{
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid #007bff"
          }}
          value={selectedImageModel}
          onChange={(e) => setSelectedImageModel(e.target.value)}
        >
          <option value="">Select Image Model</option>
          <option value="ChatGPT">ChatGPT</option>
          <option value="Gemini">Gemini</option>
          <option value="Firefly">Firefly</option>
        </select>
        <button
          style={{
            padding: "12px",
            margin: "5px",
            fontSize: "16px",
            backgroundColor: "#28a745",
            color: "white",
            border: "none",
            borderRadius: "4px"
          }}
          onClick={() => setImageModel({ image_model: selectedImageModel })}
        >
          Set Image Model
        </button>

        <select
          style={{
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid #007bff"
          }}
          value={selectedIdeaModel}
          onChange={(e) => setSelectedIdeaModel(e.target.value)}
        >
          <option value="">Select Idea Model</option>
          <option value="ChatGPT">ChatGPT</option>
          <option value="Gemini">Gemini</option>
        </select>
        <button
          style={{
            padding: "12px",
            margin: "5px",
            fontSize: "16px",
            backgroundColor: "#28a745",
            color: "white",
            border: "none",
            borderRadius: "4px"
          }}
          onClick={() => setIdeaModel({ idea_model: selectedIdeaModel })}
        >
          Set Idea Model
        </button>
        <div
          style={{
            width: "100%",

            borderTop: "1px solid #007bff"
          }}
        >
          <button
            style={{
              padding: "10px 15px",
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "16px",
              marginTop: "20px",
              width: "100%"
            }}
            onClick={() => addPromptTemplate(test_data)}
          >
            Init Prompt Template
          </button>
        </div>
      </div>

      {/* Right Side: Textareas */}
      <div
        style={{
          flex: 2,
          display: "flex",
          flexDirection: "column",
          gap: "20px",
          padding: "20px",
          backgroundColor: "#ffffff",
          borderRadius: "10px",
          boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.1)"
        }}
      >
        <textarea
          style={{
            width: "96%",
            height: "40%",
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid #007bff"
          }}
          placeholder="Enter your idea prompt here"
          value={selectedIdeaPrompt}
          onChange={(e) => setSelectedIdeaPrompt(e.target.value)}
        />
        <button
          style={{
            padding: "12px",
            margin: "5px",
            fontSize: "16px",
            backgroundColor: "#28a745",
            color: "white",
            border: "none",
            borderRadius: "4px"
          }}
          onClick={() => setIdeaPrompt({ idea_prompt: selectedIdeaPrompt })}
        >
          Set Idea Prompt
        </button>

        <textarea
          style={{
            width: "96%",
            height: "25%",
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid #007bff"
          }}
          placeholder="Enter your image prompt here"
          value={selectedImagePrompt}
          onChange={(e) => setSelectedImagePrompt(e.target.value)}
        />
        <button
          style={{
            padding: "12px",
            margin: "5px",
            fontSize: "16px",
            backgroundColor: "#28a745",
            color: "white",
            border: "none",
            borderRadius: "4px"
          }}
          onClick={() => setImagePrompt({ image_prompt: selectedImagePrompt })}
        >
          Set Image Prompt
        </button>
      </div>
    </div>
  );
}
