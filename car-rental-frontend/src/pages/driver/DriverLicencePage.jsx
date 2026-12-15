import { useState } from 'react';
import {
  useGetDriverProfileQuery,
  useSubmitDriverLicenceMutation,
} from '../../services/api';
import { DataState } from '../../components/common/DataState';
import { useToast } from '../../app/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { DriverVerificationStatus } from '../../components/common/StatusBadge';
import { ImageUpload } from '../../components/common/ImageUpload';
import { Button } from '../../components/common/Button';
import { FormField, inputClassName } from '../../components/common/FormField';
import { PageTransition } from '../../components/common/MotionPrimitives';

export function DriverLicencePage() {
  const query = useGetDriverProfileQuery();
  if (!query.data) return <DataState query={query} />;
  return <LicenceForm profile={query.data} />;
}

function LicenceForm({ profile }) {
  const { showToast } = useToast();
  const [licenceNumber, setLicenceNumber] = useState(profile.licenceNumber || '');
  const [licenceExpiry, setLicenceExpiry] = useState(profile.licenceExpiry || '');
  const [front, setFront] = useState(null);
  const [back, setBack] = useState(null);
  const [submitLicence, { isLoading: saving }] = useSubmitDriverLicenceMutation();
  // The licence can be sent only the first time, or when the admin asks for it again
  const canSubmit = ['Not Submitted', 'Resubmission Required'].includes(profile.verificationStatus);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Both sides are needed the first time; later a side can be replaced on its own
    if ((!front && !profile.hasLicenceFront) || (!back && !profile.hasLicenceBack)) {
      showToast('Choose images of both sides of the licence.', 'error');
      return;
    }
    try {
      await submitLicence({
        licenceNumber,
        expiryDate: licenceExpiry,
        front,
        back,
      }).unwrap();
      setFront(null);
      setBack(null);
      showToast('Licence submitted for admin review.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <PageTransition className="space-y-5">
      <PageHeader
        title="My Driving Licence"
        description="Submit both sides of your licence for admin review. Images are stored privately."
        action={<DriverVerificationStatus status={profile.verificationStatus} />}
      />

      {profile.notes && (
        <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900 whitespace-pre-line">
          <strong>{profile.verificationStatus}:</strong> {profile.notes}
        </div>
      )}

      {!canSubmit && profile.hasLicenceFront && profile.hasLicenceBack && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-900">
          Licence uploaded.{' '}
          {profile.verificationStatus === 'Pending Review' && 'It is waiting for admin review.'}
          {profile.verificationStatus === 'Verified' && 'It has been verified by the admin.'}
          {profile.verificationStatus === 'Rejected' && 'The admin has rejected it.'}
          {' '}You can send it again only if the admin asks for a resubmission.
        </div>
      )}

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
              readOnly={!canSubmit}
              required
            />
          </FormField>

          <FormField label="Expiry date">
            <input
              type="date"
              value={licenceExpiry}
              onChange={(e) => setLicenceExpiry(e.target.value)}
              className={inputClassName}
              readOnly={!canSubmit}
              required
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ImageUpload
            label="Front of licence"
            previewUrl={profile.licenceFrontUrl}
            onSelect={setFront}
            readOnly={!canSubmit}
          />
          <ImageUpload
            label="Back of licence"
            previewUrl={profile.licenceBackUrl}
            onSelect={setBack}
            readOnly={!canSubmit}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border-warm">
          <div className="flex items-center gap-2 text-xs text-slate-muted">
            <span>Current status:</span>
            <DriverVerificationStatus status={profile.verificationStatus} />
          </div>
          {canSubmit && (
            <Button type="submit" variant="primary" loading={saving}>
              Submit for Review
            </Button>
          )}
        </div>
      </form>
    </PageTransition>
  );
}
