import { SignUp } from "@clerk/nextjs";
import Link from "next/link";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-fleet-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Join FleetChat
          </h1>
          <p className="text-dark-400">
            Create your account to join the verified trucking network
          </p>
        </div>

        {/* User Type Selection Info */}
        <div className="bg-dark-800 border border-dark-700 rounded-xl p-4 mb-6">
          <p className="text-sm text-dark-300 mb-3">
            FleetChat is exclusively for verified:
          </p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex items-center gap-2 text-dark-200">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              CDL Drivers
            </div>
            <div className="flex items-center gap-2 text-dark-200">
              <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
              Motor Carriers
            </div>
            <div className="flex items-center gap-2 text-dark-200">
              <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
              Freight Brokers
            </div>
            <div className="flex items-center gap-2 text-dark-200">
              <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
              Shippers
            </div>
          </div>
        </div>

        <SignUp
          appearance={{
            elements: {
              rootBox: "w-full",
              card: "bg-dark-800 border border-dark-700 shadow-2xl",
              headerTitle: "text-white",
              headerSubtitle: "text-dark-400",
              socialButtonsBlockButton:
                "bg-dark-700 border-dark-600 text-white hover:bg-dark-600",
              socialButtonsBlockButtonText: "text-dark-100",
              dividerLine: "bg-dark-700",
              dividerText: "text-dark-500",
              formFieldLabel: "text-dark-300",
              formFieldInput:
                "bg-dark-700 border-dark-600 text-white placeholder-dark-500",
              formButtonPrimary:
                "bg-fleet-600 hover:bg-fleet-700 text-white",
              footerActionLink: "text-fleet-500 hover:text-fleet-400",
            },
          }}
        />

        <p className="text-center text-dark-500 text-sm mt-6">
          By signing up, you agree to our{" "}
          <Link href="/terms" className="text-fleet-500 hover:underline">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-fleet-500 hover:underline">
            Privacy Policy
          </Link>
        </p>
      </div>
    </div>
  );
}

