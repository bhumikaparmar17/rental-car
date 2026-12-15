import { useState } from 'react';
import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import {
  useDeleteVehicleImageMutation,
  useReorderVehicleImagesMutation,
  useUploadVehicleImageMutation,
} from '../../services/api';
import { ConfirmDialog } from './ConfirmDialog';
import { ImageUpload } from './ImageUpload';

const MAX_IMAGES = 8;

// The images of a saved vehicle. Every change is stored straight away.
export function VehicleGallery({ vehicleId, images, onChange }) {
  const [upload, uploading] = useUploadVehicleImageMutation();
  const [remove, removing] = useDeleteVehicleImageMutation();
  const [reorder, reordering] = useReorderVehicleImagesMutation();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [error, setError] = useState('');
  const busy = uploading.isLoading || removing.isLoading || reordering.isLoading;

  const run = async (request) => {
    setError('');
    try {
      const vehicle = await request.unwrap();
      onChange(vehicle.images);
    } catch (err) {
      setError(err.message || 'Could not change the images.');
    }
  };

  const move = (index, step) => {
    const ids = images.map((image) => image.id);
    [ids[index], ids[index + step]] = [ids[index + step], ids[index]];
    run(reorder({ id: vehicleId, imageIds: ids }));
  };

  const control =
    'p-1 rounded text-charcoal hover:bg-ivory disabled:opacity-30 cursor-pointer disabled:cursor-default';

  return (
    <div className="space-y-2.5">
      <p className="text-xs font-medium text-charcoal">
        Images ({images.length}/{MAX_IMAGES}). The first one is the main image.
      </p>
      {error && <p className="text-xs text-red-700">{error}</p>}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {images.map((image, index) => (
            <figure key={image.id} className="rounded-lg border border-border-warm overflow-hidden">
              <img
                src={image.url}
                alt={`Vehicle image ${index + 1}`}
                className="w-full aspect-[16/10] object-cover bg-ivory"
              />
              <figcaption className="flex items-center justify-between px-1 py-0.5">
                <button
                  type="button"
                  className={control}
                  disabled={busy || index === 0}
                  onClick={() => move(index, -1)}
                  aria-label={`Move image ${index + 1} left`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-[11px] text-slate-muted">
                  {index === 0 ? 'Main' : index + 1}
                </span>
                <button
                  type="button"
                  className={control}
                  disabled={busy || index === images.length - 1}
                  onClick={() => move(index, 1)}
                  aria-label={`Move image ${index + 1} right`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  className={control}
                  disabled={busy}
                  onClick={() => setDeleteTarget(image)}
                  aria-label={`Delete image ${index + 1}`}
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-600" />
                </button>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
      {images.length < MAX_IMAGES && (
        <ImageUpload
          key={images.map((image) => image.id).join('-')}
          label={uploading.isLoading ? 'Uploading…' : 'Add image'}
          onSelect={(image) => run(upload({ id: vehicleId, image }))}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          run(remove({ id: vehicleId, imageId: deleteTarget.id }));
          setDeleteTarget(null);
        }}
        title="Delete Image"
        message="Remove this image from the vehicle? This cannot be undone."
        confirmLabel="Delete Image"
      />
    </div>
  );
}
