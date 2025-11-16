import React, { useRef, useState } from 'react';
import './CameraCapture.css';

interface CameraCaptureProps {
  onImageCapture: (file: File) => void;
  isAnalyzing: boolean;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onImageCapture, isAnalyzing }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleImageFile(file);
    }
  };

  const handleImageFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewImage(e.target?.result as string);
      onImageCapture(file);
    };
    reader.readAsDataURL(file);
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' } // Use back camera on mobile
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setIsCameraActive(true);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Could not access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      setIsCameraActive(false);
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0);

        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' });
            setPreviewImage(URL.createObjectURL(blob));
            stopCamera();
            onImageCapture(file);
          }
        }, 'image/jpeg', 0.9);
      }
    }
  };

  const resetPreview = () => {
    setPreviewImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="camera-capture">
      <h2>Capture Food Image</h2>
      
      <div className="capture-area">
        {previewImage ? (
          <div className="preview-container">
            <img src={previewImage} alt="Preview" className="preview-image" />
            <button onClick={resetPreview} className="reset-btn">
              Take Another Photo
            </button>
          </div>
        ) : isCameraActive ? (
          <div className="camera-container">
            <video ref={videoRef} autoPlay playsInline className="camera-video" />
            <button onClick={capturePhoto} className="capture-btn">
              📸 Capture
            </button>
            <button onClick={stopCamera} className="stop-btn">
              Stop Camera
            </button>
          </div>
        ) : (
          <div className="upload-area">
            <p>Upload a photo or use your camera</p>
            <div className="button-group">
              <button onClick={startCamera} className="camera-btn">
                📷 Use Camera
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="upload-btn"
              >
                📁 Upload Photo
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
          </div>
        )}
      </div>

      {isAnalyzing && (
        <div className="analyzing-overlay">
          <div className="spinner"></div>
          <p>Analyzing food...</p>
        </div>
      )}
    </div>
  );
};

export default CameraCapture;

