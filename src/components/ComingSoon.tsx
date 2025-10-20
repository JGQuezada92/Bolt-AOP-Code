interface ComingSoonProps {
  activeSection: string;
}

export default function ComingSoon({ activeSection }: ComingSoonProps) {
  const getSectionTitle = () => {
    switch (activeSection) {
      case 'dashboard':
        return 'Dashboard';
      case 'aop':
        return 'Annual Operating Plan';
      case 'review':
        return 'Review';
      case 'master-hub':
        return 'Master Hub';
      case 'settings':
        return 'Settings';
      case 'help':
        return 'Help';
      case 'profile':
        return 'Profile';
      default:
        return 'Dashboard';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="text-center max-w-lg">
        <div className="mb-8 flex justify-center">
          <svg
            className="w-64 h-64"
            viewBox="0 0 400 400"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="200" cy="200" r="180" fill="#F3F4F6" />

            <path
              d="M200 100C200 100 160 120 160 160C160 200 200 220 200 220C200 220 240 200 240 160C240 120 200 100 200 100Z"
              fill="#E5E7EB"
            />

            <rect x="120" y="200" width="160" height="120" rx="8" fill="#60A5FA" opacity="0.2" />

            <path
              d="M140 230 L180 270 L260 190"
              stroke="#60A5FA"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />

            <circle cx="300" cy="120" r="20" fill="#DBEAFE" />
            <circle cx="100" cy="280" r="15" fill="#DBEAFE" />
            <circle cx="320" cy="280" r="12" fill="#DBEAFE" />

            <path
              d="M200 50 L210 80 L240 85 L215 108 L222 138 L200 123 L178 138 L185 108 L160 85 L190 80 Z"
              fill="#FCD34D"
              opacity="0.6"
            />
          </svg>
        </div>

        <h1 className="text-4xl font-semibold text-gray-900 mb-4">
          {getSectionTitle()}
        </h1>

        <div className="inline-block px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-sm font-medium mb-6">
          Coming Soon
        </div>

        <p className="text-gray-600 text-lg leading-relaxed">
          We're working hard to bring you this feature. Stay tuned for updates as we continue to build an exceptional experience.
        </p>

        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            This section will be available soon
          </p>
        </div>
      </div>
    </div>
  );
}
