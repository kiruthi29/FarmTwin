import React from 'react';
import { Info } from 'lucide-react';
import { PROTOTYPE_DISCLAIMER } from '../utils/constants';

export default function DisclaimerBanner({ compact = false, extraText = '' }) {
  return (
    <div
      className="disclaimer-banner"
      role="note"
      style={compact ? { padding: '10px 14px', fontSize: '0.8rem', marginBottom: 14 } : undefined}
    >
      <Info size={17} />
      <div>
        <strong>Prototype Notice:</strong> {PROTOTYPE_DISCLAIMER}
        {extraText ? ` ${extraText}` : ''}
      </div>
    </div>
  );
}
