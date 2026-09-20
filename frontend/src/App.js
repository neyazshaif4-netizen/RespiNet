import { useState } from "react";
import Header from "./MyComponents/Header";
import UploadBox from "./MyComponents/UploadBox";
import Result from "./MyComponents/Result";
import Footer from "./MyComponents/Footer";
import "./App.css";

// Change this if your backend runs somewhere else
const API_URL = "http://127.0.0.1:8000";

function App() {
  // the image file the user picked
  const [file, setFile] = useState(null);
  // a local preview URL for that image
  const [preview, setPreview] = useState(null);
  // the JSON that /predict sends back
  const [result, setResult] = useState(null);
  // true while we wait for the backend
  const [loading, setLoading] = useState(false);
  // error message to show, or null
  const [error, setError] = useState(null);

  // called by UploadBox when a file is picked or dropped
  const handleFile = (pickedFile) => {
    setFile(pickedFile);
    setPreview(URL.createObjectURL(pickedFile));
    setResult(null);
    setError(null);
  };

  // send the image to the FastAPI backend
  const handleAnalyse = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      // FastAPI's /predict expects a form field named "file"
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(API_URL + "/predict", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Server responded with status " + response.status);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(
        "Could not reach the model. Start the backend with " +
          "`uvicorn main:app --reload` and try again."
      );
      console.error(err);
    }

    setLoading(false);
  };

  // clear everything and go back to the empty state
  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="app">
      <Header />

      <main className="main">
        <UploadBox
          preview={preview}
          fileName={file ? file.name : null}
          loading={loading}
          onFile={handleFile}
          onAnalyse={handleAnalyse}
          onReset={handleReset}
        />

        {error && <p className="error">{error}</p>}

        {result && <Result result={result} />}
      </main>

      <Footer />
    </div>
  );
}

export default App;
