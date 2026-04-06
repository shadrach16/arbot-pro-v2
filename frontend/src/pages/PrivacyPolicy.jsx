import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const PrivacyPolicy = () => {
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
        <h1 className="text-4xl font-black text-[#f4eeff] mb-2">Privacy Policy</h1>
        <p className="text-[#b8add2] mb-8">Last Updated: January 24, 2026</p>

        {/* Content */}
        <div className="space-y-8 text-[#e0dce6]">
          <section>
            <h2 className="text-2xl font-bold text-[#1fc7d4] mb-4">1. Introduction</h2>
            <p className="leading-relaxed">
              FanToken Swap ("we", "our", or "the Platform") is committed to protecting your privacy. This Privacy 
              Policy explains how we collect, use, and safeguard information when you use our decentralized 
              application.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#1fc7d4] mb-4">2. Information We Collect</h2>
            <p className="leading-relaxed mb-4">
              As a decentralized application, we collect minimal information:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Wallet Addresses:</strong> Public blockchain addresses you connect to the Platform</li>
              <li><strong>Transaction Data:</strong> On-chain transaction information (publicly available on blockchain)</li>
              <li><strong>Usage Data:</strong> Anonymous analytics about Platform usage to improve our service</li>
              <li><strong>Device Information:</strong> Browser type, device type for optimization purposes</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#1fc7d4] mb-4">3. Information We Do NOT Collect</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Personal identification information (name, email, phone number)</li>
              <li>Private keys or seed phrases (never share these with anyone)</li>
              <li>Financial account information from traditional banking</li>
              <li>Government-issued identification documents</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#1fc7d4] mb-4">4. How We Use Information</h2>
            <p className="leading-relaxed mb-4">
              We use the collected information to:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Provide and maintain the Platform's functionality</li>
              <li>Improve user experience and Platform performance</li>
              <li>Detect and prevent fraudulent activities</li>
              <li>Comply with legal obligations when required</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#1fc7d4] mb-4">5. Blockchain Data</h2>
            <p className="leading-relaxed">
              Please be aware that blockchain transactions are publicly visible and permanently recorded on the 
              respective blockchain networks. This includes your wallet address and transaction history. This 
              data cannot be modified or deleted due to the nature of blockchain technology.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#1fc7d4] mb-4">6. Third-Party Services</h2>
            <p className="leading-relaxed">
              We may integrate third-party services such as wallet providers, price feeds, and analytics tools. 
              These services have their own privacy policies, and we encourage you to review them. We are not 
              responsible for the privacy practices of third-party services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#1fc7d4] mb-4">7. Data Security</h2>
            <p className="leading-relaxed">
              We implement industry-standard security measures to protect the limited data we collect. However, 
              no method of transmission over the Internet is 100% secure. You are responsible for maintaining 
              the security of your wallet and private keys.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#1fc7d4] mb-4">8. Your Rights</h2>
            <p className="leading-relaxed">
              Depending on your jurisdiction, you may have rights regarding your personal data, including the 
              right to access, correct, or delete certain information. Contact us through our official channels 
              to exercise these rights.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#1fc7d4] mb-4">9. Changes to This Policy</h2>
            <p className="leading-relaxed">
              We may update this Privacy Policy from time to time. We will notify users of any material changes 
              by updating the "Last Updated" date. Continued use of the Platform constitutes acceptance of the 
              updated policy.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#1fc7d4] mb-4">10. Contact Us</h2>
            <p className="leading-relaxed">
              If you have questions about this Privacy Policy, please reach out through our official social 
              media channels or community forums.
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

export default PrivacyPolicy;
