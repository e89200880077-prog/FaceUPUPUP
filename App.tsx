import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { Spinner } from './components/Spinner';
import { WandIcon, DownloadIcon } from './components/icons';
import { extractPromptFromImage, generateCompositeImage } from './services/geminiService';
import type { ImageFile } from './types';

const App: React.FC = () => {
  const [faceImage, setFaceImage] = useState<ImageFile | null>(null);
  const [targetImage, setTargetImage] = useState<ImageFile | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [extractedPrompt, setExtractedPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [status, setStatus] = useState<string>('Upload your face and a target scene to begin.');
  const [error, setError] = useState<string | null>(null);

  const handleFaceImageUpload = (image: ImageFile) => {
    setFaceImage(image);
    setError(null);
    if (targetImage) {
        setStatus('Ready to extract prompt from target scene.');
    } else {
        setStatus('Now upload a target scene.');
    }
  };

  const handleTargetImageUpload = useCallback(async (image: ImageFile) => {
    setTargetImage(image);
    setExtractedPrompt('');
    setGeneratedImage(null);
    setError(null);
    if (!faceImage) {
      setStatus('Now upload your face.');
      return;
    }
    
    setIsLoading(true);
    setStatus('Analyzing target scene and extracting prompt...');
    try {
      const prompt = await extractPromptFromImage(image.data, image.mimeType);
      setExtractedPrompt(prompt);
      setStatus('Prompt extracted successfully! You can now edit it below.');
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to extract prompt: ${errorMessage}`);
      setStatus('Error extracting prompt. Please try another image.');
    } finally {
      setIsLoading(false);
    }
  }, [faceImage]);

  const handleGenerate = async () => {
    if (!faceImage || !targetImage || !extractedPrompt) return;

    setIsLoading(true);
    setGeneratedImage(null);
    setError(null);
    setStatus('Magically creating a new scene... This may take a moment.');

    try {
      const compositeImage = await generateCompositeImage(faceImage, extractedPrompt);
      setGeneratedImage(`data:image/jpeg;base64,${compositeImage}`);
      setStatus('Image generated successfully!');
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to generate image: ${errorMessage}`);
      setStatus('Error generating image. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setExtractedPrompt(e.target.value);
  };
  
  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = 'ai-face-fusion-result.jpeg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isGenerateDisabled = !faceImage || !targetImage || !extractedPrompt || isLoading;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans p-4">
      <div className="container mx-auto max-w-6xl">
        <header className="text-center mb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-600 mb-1">
            AI Face Fusion
          </h1>
          <p className="text-md text-slate-400">
            Place your face into any scene with the power of Gemini.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Inputs & Status */}
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <ImageUploader title="1. Your Face" onImageUpload={handleFaceImageUpload} />
              <ImageUploader title="2. Target Scene" onImageUpload={handleTargetImageUpload} />
            </div>
            <div className="bg-slate-800 rounded-lg p-3 min-h-[4rem] flex items-center justify-center flex-col text-center">
              <p className="text-xs font-medium text-slate-400">STATUS</p>
              <p className="text-md text-white font-semibold">{error ? `Error: ${error}` : status}</p>
            </div>
            {extractedPrompt && !error && (
               <div className="bg-slate-800/50 p-3 rounded-lg text-left">
                <label htmlFor="prompt-editor" className="text-xs font-medium text-cyan-400">
                  Editable Prompt:
                </label>
                <textarea
                  id="prompt-editor"
                  value={extractedPrompt}
                  onChange={handlePromptChange}
                  className="w-full h-24 bg-slate-900/50 rounded-md p-2 mt-1 text-slate-300 text-sm focus:ring-2 focus:ring-cyan-500 focus:outline-none resize-none"
                  aria-label="Editable prompt for image generation"
                />
            </div>
            )}
          </div>

          {/* Right Column: Output & Generate Button */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col items-center justify-center bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-700 p-4 aspect-[4/3] lg:aspect-auto lg:h-full">
              {isLoading && !generatedImage ? (
                 <div className="flex flex-col items-center text-center">
                    <Spinner />
                    <p className="mt-4 text-slate-300 animate-pulse">{status}</p>
                 </div>
              ) : generatedImage ? (
                <div className="relative w-full h-full group">
                    <img src={generatedImage} alt="Generated composite" className="w-full h-full object-contain rounded-lg" />
                    <button
                        onClick={handleDownload}
                        className="absolute top-2 right-2 bg-slate-900/50 p-2 rounded-full text-white hover:bg-cyan-500/80 transition-all duration-300 opacity-0 group-hover:opacity-100"
                        title="Download Image"
                        aria-label="Download Image"
                    >
                        <DownloadIcon className="w-6 h-6" />
                    </button>
                </div>
              ) : (
                <div className="text-center">
                  <WandIcon className="w-12 h-12 mx-auto text-slate-500 mb-3" />
                  <h3 className="text-lg font-semibold text-slate-300">3. Your Result</h3>
                  <p className="text-slate-400 text-sm">The final image will appear here.</p>
                </div>
              )}
            </div>
             <button
                onClick={handleGenerate}
                disabled={isGenerateDisabled}
                className="px-12 py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold text-md rounded-full shadow-lg hover:shadow-cyan-500/50 transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none"
             >
                Generate Image
             </button>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;