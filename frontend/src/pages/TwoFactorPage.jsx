/**
 * TwoFactor Page
 */

import React from 'react';
import TwoFactorManager from '../components/services/TwoFactorManager';

function TwoFactorPage() {
  return (
    <div className="min-h-screen bg-[#0d0d12] px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <TwoFactorManager />
      </div>
    </div>
  );
}

export default TwoFactorPage;
