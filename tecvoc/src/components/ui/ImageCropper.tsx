import { useState, useCallback, useImperativeHandle, forwardRef } from 'react';
import Cropper from 'react-easy-crop';
import type { Area } from 'react-easy-crop';
import { useTranslation } from '../../i18n/useTranslation';

interface Props {
  onCropComplete: (croppedBlob: Blob) => void;
  onCancel: () => void;
}

export interface ImageCropperRef {
  /** Returns the cropped blob from the current crop area, or null if no image loaded */
  getCroppedBlob: () => Promise<Blob | null>;
  /** Whether an image has been loaded into the cropper */
  hasImage: () => boolean;
}

function cropImage(imageSrc: string, area: Area): Promise<Blob | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = imageSrc;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = area.width;
      canvas.height = area.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(
        img,
        area.x,
        area.y,
        area.width,
        area.height,
        0,
        0,
        area.width,
        area.height
      );
      canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.9);
    };
    img.onerror = () => resolve(null);
  });
}

export const ImageCropper = forwardRef<ImageCropperRef, Props>(
  ({ onCropComplete, onCancel }, ref) => {
    const { t } = useTranslation();
    const [imageSrc, setImageSrc] = useState<string | null>(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

    const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => setImageSrc(reader.result as string);
      reader.readAsDataURL(file);
    };

    const onCropDone = useCallback((_: Area, areaPixels: Area) => {
      setCroppedAreaPixels(areaPixels);
    }, []);

    const handleConfirm = async () => {
      if (!imageSrc || !croppedAreaPixels) return;
      const blob = await cropImage(imageSrc, croppedAreaPixels);
      if (blob) onCropComplete(blob);
    };

    // Expose getCroppedBlob so parent can auto-crop on save
    useImperativeHandle(ref, () => ({
      getCroppedBlob: async () => {
        if (!imageSrc || !croppedAreaPixels) return null;
        return cropImage(imageSrc, croppedAreaPixels);
      },
      hasImage: () => !!imageSrc,
    }));

    return (
      <div className="space-y-4">
        {!imageSrc ? (
          <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-dark-500 rounded-xl cursor-pointer hover:border-accent-500 hover:bg-accent-500/5 transition-colors">
            <svg className="w-10 h-10 text-dark-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-sm text-dark-400">{t('selectImage')}</span>
            <input type="file" accept="image/*" onChange={onFileChange} className="hidden" />
          </label>
        ) : (
          <>
            <div className="relative w-full h-64 rounded-xl overflow-hidden">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropDone}
              />
            </div>
            <input
              type="range"
              min={1}
              max={3}
              step={0.1}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full"
            />
            <div className="flex gap-3">
              <button
                onClick={handleConfirm}
                className="flex-1 px-4 py-2 bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition-colors font-medium text-sm"
              >
                {t('cropImage')}
              </button>
              <button
                onClick={onCancel}
                className="px-4 py-2 bg-dark-600 text-dark-200 rounded-lg hover:bg-dark-500 transition-colors font-medium text-sm"
              >
                {t('cancel')}
              </button>
            </div>
          </>
        )}
      </div>
    );
  }
);
