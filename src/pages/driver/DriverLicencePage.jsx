import { useEffect, useState } from 'react';
import { rentalService } from '../../services/rentalService';
import { useRentalSync } from '../../services/useRentalSync';
import { useToast } from '../../app/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { DriverVerificationStatus } from '../../components/common/StatusBadge';
import { ImageUpload } from '../../components/common/ImageUpload';
import { Button } from '../../components/common/Button';
import { FormField, inputClassName } from '../../components/common/FormField';
import { PageTransition } from '../../components/common/MotionPrimitives';

export function DriverLicencePage() {
  useRentalSync();
  const { showToast } = useToast();
  const profile = rentalService.getDriverProfile();

  const [licenceNumber, setLicenceNumber] = useState(profile.licenceNumber || '');
  const [licenceExpiry, setLicenceExpiry] = useState(profile.licenceExpiry || '');
  const [frontUrl, setFrontUrl] = useState(profile.licenceFrontUrl || '');
  const [backUrl, setBackUrl] = useState(profile.licenceBackUrl || '');

  useEffect(() => {
    setLicenceNumber(profile.licenceNumber || '');
    setLicenceExpiry(profile.licenceExpiry || '');
    setFrontUrl(profile.licenceFrontUrl || '');
    setBackUrl(profile.licenceBackUrl || '');
  }, [profile.id, profile.licenceNumber, profile.licenceExpiry, profile.licenceFrontUrl, profile.licenceBackUrl]);

  const handleSubmit = (e) => {
    e.preventDefault();
    rentalService.submitDriverLicence({
      licenceNumber,
      licenceExpiry,
      licenceFrontUrl: frontUrl,
      licenceBackUrl: backUrl,
    });
    showToast('Licence submitted for demo admin review.', 'success');
  };

  return (
    <PageTransition className="space-y-5">
      <PageHeader
        title="My Driving Licence"
        description="Local UI preview only. Do not upload real personal documents."
        action={<DriverVerificationStatus status={profile.verificationStatus} />}
      />

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-border-warm bg-surface p-5 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Licence number">
            <input
              type="text"
              value={licenceNumber}
              onChange={(e) => setLicenceNumber(e.target.value)}
              className={inputClassName}
              placeholder="e.g. DL-9042-8812"
              required
            />
          </FormField>

          <FormField label="Expiry date">
            <input
              type="date"
              value={licenceExpiry}
              onChange={(e) => setLicenceExpiry(e.target.value)}
              className={inputClassName}
              required
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ImageUpload
            label="Front of licence"
            previewUrl={frontUrl}
            onSelect={setFrontUrl}
          />
          <ImageUpload
            label="Back of licence"
            previewUrl={backUrl}
            onSelect={setBackUrl}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border-warm">
          <div className="flex items-center gap-2 text-xs text-slate-muted">
            <span>Current status:</span>
            <DriverVerificationStatus status={profile.verificationStatus} />
          </div>
          <Button type="submit" variant="primary">
            Submit for Review
          </Button>
        </div>
      </form>
    </PageTransition>
  );
}
