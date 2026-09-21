import React, { useState } from "react";
import Header from "./MyComponents/Header";
import UploadBox from "./MyComponents/UploadBox";
import Result from "./MyComponents/Result";
import Footer from "./MyComponents/Footer";
import NeuralBackground from "./MyComponents/NeuralBackground";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFile = (pickedFile) => {
    setFile(pickedFile);
    setPreview(URL.createObjectURL(pickedFile));
    setResult(null);
    setError(null);
  };

  const handleAnalyse = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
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

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
  };

  return (
    <>
      <NeuralBackground />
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
    </>
  );
}

export default App;