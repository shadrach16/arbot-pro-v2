import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0c0c1d] to-[#08060B] text-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-[#1fc7d4] hover:text-[#19b0bb] mb-8 transition-colors"
        >
          <ArrowLeft size={20} />
          Back to Home
        </Link>

        {/* Header */}
        <h1 className="text-4xl font-black text-[#f4eeff] mb-2">Terms of Service</h1>
        <p className="text-[#b8add2] mb-8">Last Updated: January 24, 2026</p>

        {/* Content */}
        <div className="space-y-8 text-[#e0dce6]">
          <section>
            <h2 className="text-2xl font-bold text-[#1fc7d4] mb-4">1. Acceptance of Terms</h2>
            <p className="leading-relaxed">
              By accessing or using FanToken Swap ("the Platform"), you agree to be bound by these Terms of Service. 
              If you do not agree to these terms, please do not use the Platform. These terms constitute a legally 
              binding agreement between you and FanToken.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#1fc7d4] mb-4">2. Description of Service</h2>
            <p className="leading-relaxed">
              FanToken Swap is a decentralized application that enables users to swap cryptocurrency tokens across 
              multiple blockchain networks. The Platform acts as an interface to interact with various blockchain 
              protocols and does not custody user funds at any time.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#1fc7d4] mb-4">3. Eligibility</h2>
            <p className="leading-relaxed">
              You must be at least 18 years old and legally permitted to use cryptocurrency services in your 
              jurisdiction. By using the Platform, you represent that you meet these requirements and that your 
              use complies with all applicable laws and regulations.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#1fc7d4] mb-4">4. Risks</h2>
            <p className="leading-relaxed mb-4">
              You acknowledge and accept the following risks:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Cryptocurrency values are highly volatile and may fluctuate significantly</li>
              <li>Smart contract interactions carry inherent risks including potential loss of funds</li>
              <li>Blockchain transactions are irreversible once confirmed</li>
              <li>Network congestion may affect transaction speed and fees</li>
              <li>Regulatory changes may impact the availability of services</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#1fc7d4] mb-4">5. User Responsibilities</h2>
            <p className="leading-relaxed">
              You are solely responsible for maintaining the security of your wallet credentials, private keys, 
              and seed phrases. You agree not to use the Platform for any unlawful purposes, including money 
              laundering, fraud, or any activities that violate applicable laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#1fc7d4] mb-4">6. Limitation of Liability</h2>
            <p className="leading-relaxed">
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, FANTOKEN SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, 
              SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING LOSS OF PROFITS, DATA, OR OTHER INTANGIBLE 
              LOSSES RESULTING FROM YOUR USE OF THE PLATFORM.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#1fc7d4] mb-4">7. Modifications</h2>
            <p className="leading-relaxed">
              We reserve the right to modify these Terms at any time. Continued use of the Platform after changes 
              constitutes acceptance of the modified terms. We encourage you to review these Terms periodically.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#1fc7d4] mb-4">8. Contact</h2>
            <p className="leading-relaxed">
              For questions about these Terms, please contact us through our official social media channels or 
              community forums.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-[#383241] text-center text-[#6b617b]">
          <p>© 2026 FanToken. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;
