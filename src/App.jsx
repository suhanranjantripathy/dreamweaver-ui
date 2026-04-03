import { useState } from 'react'
import './App.css'

async function query(data) {
  const response = await fetch(
    "https://router.huggingface.co/nscale/v1/images/generations",
    {
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_HF_TOKEN}`,
        "Content-Type": "application/json",
      },
      method: "POST",
      body: JSON.stringify(data),
    }
  )
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.error || `API Error: ${response.status} ${response.statusText}`)
  }
  const result = await response.json()
  return result
}

function App() {
  const [prompt, setPrompt] = useState('')
  const [imageUrl, setImageUrl] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleGenerate = async (e) => {
    e.preventDefault()
    if (!prompt.trim()) return

    setIsLoading(true)
    setImageUrl(null)
    setError(null)

    try {
      const result = await query({
        response_format: "b64_json",
        prompt: prompt.trim(),
        model: "stabilityai/stable-diffusion-xl-base-1.0",
      })

      const b64 = result?.data?.[0]?.b64_json
      if (!b64) throw new Error("No image data returned from the API.")

      setImageUrl(`data:image/png;base64,${b64}`)
    } catch (err) {
      console.error(err)
      setError(err.message || "Something went wrong during generation.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="app-container">
      <div className="generator-card">

        {/* Header */}
        <header className="header">
          <div className="header-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l1.912 5.813a2 2 0 001.275 1.275L21 12l-5.813 1.912a2 2 0 00-1.275 1.275L12 21l-1.912-5.813a2 2 0 00-1.275-1.275L3 12l5.813-1.912a2 2 0 001.275-1.275L12 3z"/>
            </svg>
            AI Image Generator
          </div>
          <h1>DreamWeaver UI</h1>
          <p>Describe your imagination and watch it come to life with Stable Diffusion XL.</p>
        </header>

        {/* Input */}
        <form onSubmit={handleGenerate} className="input-group">
          <div className="input-wrapper">
            <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
            </svg>
            <input
              id="prompt-input"
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A futuristic city at sunset, synthwave style..."
              className="text-input"
              disabled={isLoading}
              autoComplete="off"
            />
          </div>

          <button
            id="generate-btn"
            type="submit"
            className="generate-btn"
            disabled={isLoading || !prompt.trim()}
          >
            {isLoading ? (
              <>
                <div className="spinner" aria-hidden="true"></div>
                Generating...
              </>
            ) : (
              <>
                <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3l1.912 5.813a2 2 0 001.275 1.275L21 12l-5.813 1.912a2 2 0 00-1.275 1.275L12 21l-1.912-5.813a2 2 0 00-1.275-1.275L3 12l5.813-1.912a2 2 0 001.275-1.275L12 3z"/>
                </svg>
                Generate Image
              </>
            )}
          </button>
        </form>

        {/* Image Display */}
        <div className={`image-display-section${imageUrl ? ' has-image' : ''}`}>
          {isLoading ? (
            <div className="loading-state" role="status" aria-live="polite">
              <div className="loading-animation" aria-hidden="true">
                <div className="loading-ring"></div>
                <div className="loading-ring"></div>
                <div className="loading-ring"></div>
              </div>
              <p>Crafting your vision...</p>
              <p className="loading-subtext">This may take 10–30 seconds</p>
            </div>
          ) : error ? (
            <div className="error-state" role="alert">
              <svg className="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <p className="error-message">{error}</p>
            </div>
          ) : imageUrl ? (
            <div className="result-state">
              <img src={imageUrl} alt={prompt} className="generated-image" />
              <div className="image-overlay">
                <a
                  href={imageUrl}
                  download="dreamweaver-image.png"
                  className="download-btn"
                  aria-label="Download generated image"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                    <polyline points="7 10 12 15 17 10"/>
                    <line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                  Download
                </a>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
              <p>Your generated image will appear here</p>
              <p className="empty-state-hint">Type a prompt above and click Generate</p>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}

export default App
