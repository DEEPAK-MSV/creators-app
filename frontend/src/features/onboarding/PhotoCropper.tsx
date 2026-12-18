import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Image as ImageIcon, ImageOff } from 'lucide-react';

type Props = {
  source: File | string;
  onSave: (photo: string) => void;
  onCancel: () => void;
  onRetry: () => void;
};

type Point = { x: number; y: number };

// All positions are fractions of the square frame, independent of screen size.
const aperture = 0.75;

function clampOffset(value: number, imageSize: number) {
  const limit = (imageSize - aperture) / 2;
  return Math.max(-limit, Math.min(limit, value));
}

export default function PhotoCropper({ source, onSave, onCancel, onRetry }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const drag = useRef<Point | null>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });

  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    const photo = new Image();
    photo.onload = () => setImage(photo);
    photo.onerror = () => setFailed(true);
    const url = typeof source === 'string' ? source : URL.createObjectURL(source);
    photo.src = url;
    return () => {
      modal.close();
      photo.onload = photo.onerror = null;
      photo.removeAttribute('src');
      if (typeof source !== 'string') URL.revokeObjectURL(url);
    };
  }, [source]);

  const shorter = image ? Math.min(image.naturalWidth, image.naturalHeight) : 1;
  const width = image ? image.naturalWidth / shorter : 1;
  const height = image ? image.naturalHeight / shorter : 1;

  function move(x: number, y: number, scale = zoom) {
    setOffset({
      x: clampOffset(x, width * scale),
      y: clampOffset(y, height * scale),
    });
  }

  function pan(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId))
      return;
    const size = event.currentTarget.clientWidth;
    move(
      offset.x + (event.clientX - drag.current.x) / size,
      offset.y + (event.clientY - drag.current.y) / size,
    );
    drag.current = { x: event.clientX, y: event.clientY };
  }

  function save() {
    if (!image) return;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 384;
    const ctx = canvas.getContext('2d');
    if (!ctx) return setFailed(true);
    const side = (shorter / zoom) * aperture;
    const x = (image.naturalWidth - side) / 2 - (offset.x * shorter) / zoom;
    const y = (image.naturalHeight - side) / 2 - (offset.y * shorter) / zoom;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, x, y, side, side, 0, 0, canvas.width, canvas.height);
    onSave(canvas.toDataURL('image/jpeg', 0.9));
  }

  return (
    <dialog
      className="photo-crop"
      ref={dialog}
      aria-labelledby="crop-heading"
      onCancel={onCancel}
    >
      <h2 id="crop-heading">{failed ? 'Upload failed' : 'Crop your photo'}</h2>
      {failed ? (
        <>
          <p role="alert">We couldn’t open this photo. Try another PNG or JPG.</p>
          <ImageOff size={40} aria-hidden="true" />
        </>
      ) : (
        <>
          <p>For best results, use a PNG or JPG image at least 300 × 300 px.</p>
          <div
            className="photo-crop-area"
            tabIndex={0}
            role="group"
            aria-label="Drag the image or use the arrow keys to position it"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { x: e.clientX, y: e.clientY };
            }}
            onLostPointerCapture={() => {
              drag.current = null;
            }}
            onPointerMove={pan}
            onKeyDown={(e) => {
              const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft');
              const dy = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp');
              if (!dx && !dy) return;
              e.preventDefault();
              move(offset.x + dx * 0.02, offset.y + dy * 0.02);
            }}
          >
            {image && (
              <img
                draggable={false}
                alt="Crop preview"
                src={image.src}
                style={{
                  left: (0.5 + offset.x) * 100 + '%',
                  top: (0.5 + offset.y) * 100 + '%',
                  width: width * zoom * 100 + '%',
                  height: height * zoom * 100 + '%',
                }}
              />
            )}
            <div className="photo-aperture" style={{ width: aperture * 100 + '%' }} />
          </div>
          <div className="photo-zoom">
            <ImageIcon size={15} aria-hidden="true" />
            <input
              type="range"
              min={aperture}
              max={3}
              step={0.01}
              aria-label="Zoom photo"
              value={zoom}
              onChange={(event) => {
                const scale = Number(event.target.value);
                setZoom(scale);
                move((offset.x * scale) / zoom, (offset.y * scale) / zoom, scale);
              }}
            />
            <ImageIcon size={20} aria-hidden="true" />
          </div>
        </>
      )}
      <div className="photo-actions">
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="profile-submit"
          disabled={!failed && !image}
          onClick={failed ? onRetry : save}
        >
          {failed ? 'Try Again' : 'Save Photo'}
        </button>
      </div>
    </dialog>
  );
}
