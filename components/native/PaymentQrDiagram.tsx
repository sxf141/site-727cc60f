// Crisp inline SVG diagram explaining why Merchant QR codes work with foreign
// Visa/Mastercard on Alipay & WeChat Pay while Personal Transfer QR codes fail.
// Matches ChinaTips's porcelain-and-vermilion stamp design system (zero external assets).

export function PaymentQrDiagram() {
  return (
    <figure className="qr-diagram-fig" aria-labelledby="qr-diagram-caption">
      <svg
        viewBox="0 0 760 230"
        role="img"
        aria-label="Comparison diagram: Merchant Checkout QR works with foreign cards (0% fee under 200 RMB), whereas Personal Transfer QR blocks foreign cards"
        className="qr-diagram-svg"
      >
        <rect x="2" y="2" width="360" height="226" rx="10" fill="#ffffff" stroke="#17685a" strokeWidth="2" />
        <rect x="18" y="18" width="168" height="26" rx="13" fill="#e3f1ee" />
        <text x="102" y="35" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f4c41">
          ✓ FOREIGN CARD WORKS
        </text>
        <text x="18" y="68" fontSize="16" fontWeight="700" fill="#16232b">
          Merchant Checkout QR
        </text>
        <text x="18" y="88" fontSize="12" fill="#465661">
          Shop counter stand · cashier scanner · mini-app
        </text>

        {/* Stylized QR icon (ok) */}
        <rect x="18" y="106" width="64" height="64" rx="6" fill="#ecf1f2" stroke="#17685a" strokeWidth="1.5" />
        <rect x="26" y="114" width="16" height="16" fill="#16232b" />
        <rect x="58" y="114" width="16" height="16" fill="#16232b" />
        <rect x="26" y="146" width="16" height="16" fill="#16232b" />
        <rect x="48" y="136" width="10" height="10" fill="#17685a" />
        <rect x="62" y="150" width="12" height="12" fill="#16232b" />

        <text x="96" y="122" fontSize="12.5" fontWeight="600" fill="#16232b">
          • Screen shows shop / brand name
        </text>
        <text x="96" y="143" fontSize="12.5" fill="#465661">
          • Check the fee before tapping Pay
        </text>
        <text x="96" y="164" fontSize="12.5" fill="#465661">
          • Or tap &quot;Pay&quot; so cashier scans you
        </text>
        <text x="18" y="204" fontSize="11.5" fontWeight="600" fill="#0f4c41">
          Tip: Works at metro, Didi, restaurants, 7-Eleven, museums
        </text>

        {/* Right card: Personal Transfer QR */}
        <rect x="398" y="2" width="360" height="226" rx="10" fill="#ffffff" stroke="#a82a26" strokeWidth="2" strokeDasharray="6 4" />
        <rect x="414" y="18" width="188" height="26" rx="13" fill="#f8e7e6" />
        <text x="508" y="35" textAnchor="middle" fontSize="12" fontWeight="700" fill="#7c1d1a">
          ✕ FOREIGN CARD BLOCKED
        </text>
        <text x="414" y="68" fontSize="16" fontWeight="700" fill="#16232b">
          Personal Transfer QR
        </text>
        <text x="414" y="88" fontSize="12" fill="#465661">
          Individual person-to-person send money code
        </text>

        {/* Stylized QR icon (blocked) */}
        <rect x="414" y="106" width="64" height="64" rx="6" fill="#fbf3f2" stroke="#a82a26" strokeWidth="1.5" />
        <rect x="422" y="114" width="16" height="16" fill="#465661" />
        <rect x="454" y="114" width="16" height="16" fill="#465661" />
        <rect x="422" y="146" width="16" height="16" fill="#465661" />
        <line x1="422" y1="114" x2="470" y2="162" stroke="#a82a26" strokeWidth="3" />

        <text x="492" y="122" fontSize="12.5" fontWeight="600" fill="#16232b">
          • Screen says &quot;Transfer to individual&quot;
        </text>
        <text x="492" y="143" fontSize="12.5" fill="#465661">
          • Linked foreign cards appear grayed out
        </text>
        <text x="492" y="164" fontSize="12.5" fill="#465661">
          • Common at tiny stalls or private taxis
        </text>
        <text x="414" y="204" fontSize="11.5" fontWeight="600" fill="#7c1d1a">
          Fix: Show our &quot;Merchant QR&quot; card below or pay RMB cash
        </text>
      </svg>
      <figcaption id="qr-diagram-caption" className="fine">
        Why foreign Visa/Mastercard occasionally fails at checkout: China&apos;s wallets allow foreign cards for merchant purchases, not personal person-to-person transfers.
      </figcaption>
    </figure>
  );
}
