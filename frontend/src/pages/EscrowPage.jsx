/**
 * Escrow Page
 */

import React from 'react';
import EscrowService from '../components/services/EscrowService';

function EscrowPage() {
  return (
    <div className="min-h-screen bg-[#0d0d12] px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <EscrowService />
      </div>
    </div>
  );
}

export default EscrowPage;
