import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import {
  MessageSquare,
  Shield,
  Truck,
  Users,
  Zap,
  Lock,
  CheckCircle,
} from "lucide-react";

export default async function HomePage() {
  const { userId } = auth();

  if (userId) {
    redirect("/chat");
  }

  return (
    <div className="min-h-screen bg-dark-900">
      {/* Navigation */}
      <nav className="border-b border-dark-800 bg-dark-900/80 backdrop-blur-lg fixed top-0 w-full z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-fleet-600 rounded-xl flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">FleetChat</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/sign-in"
                className="text-dark-300 hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link href="/sign-up" className="btn-primary">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-fleet-600/20 text-fleet-400 px-4 py-2 rounded-full text-sm font-medium mb-8">
            <Shield className="w-4 h-4" />
            Verified Network Only
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight">
            Trucking Communication
            <br />
            <span className="text-fleet-500">Reimagined</span>
          </h1>
          <p className="text-xl text-dark-400 max-w-2xl mx-auto mb-10">
            Secure, verified messaging for trucking companies, brokers, drivers,
            and shippers. Only verified CDL holders and registered companies can
            join.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/sign-up" className="btn-primary text-lg px-8 py-3">
              Start Free Trial
            </Link>
            <Link
              href="#features"
              className="btn-secondary text-lg px-8 py-3"
            >
              See Features
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 max-w-3xl mx-auto mt-20">
            <div>
              <div className="text-4xl font-bold text-white">100%</div>
              <div className="text-dark-400">Verified Users</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-white">E2E</div>
              <div className="text-dark-400">Encrypted</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-white">24/7</div>
              <div className="text-dark-400">Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-dark-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
              Built for the Trucking Industry
            </h2>
            <p className="text-dark-400 text-lg max-w-2xl mx-auto">
              Every feature designed specifically for how trucking professionals
              communicate.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="card hover:border-fleet-600 transition-colors">
              <div className="w-12 h-12 bg-fleet-600/20 rounded-xl flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-fleet-500" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Verified Network
              </h3>
              <p className="text-dark-400">
                Only verified CDL drivers and registered MC/DOT carriers can
                join. No spam, no scams.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="card hover:border-fleet-600 transition-colors">
              <div className="w-12 h-12 bg-emerald-600/20 rounded-xl flex items-center justify-center mb-4">
                <Lock className="w-6 h-6 text-emerald-500" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                End-to-End Encrypted
              </h3>
              <p className="text-dark-400">
                Rate negotiations and sensitive documents stay private with
                military-grade encryption.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="card hover:border-fleet-600 transition-colors">
              <div className="w-12 h-12 bg-purple-600/20 rounded-xl flex items-center justify-center mb-4">
                <Truck className="w-6 h-6 text-purple-500" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Load Updates
              </h3>
              <p className="text-dark-400">
                One-tap status updates: Picked up, In transit, Delivered. Keep
                everyone informed instantly.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="card hover:border-fleet-600 transition-colors">
              <div className="w-12 h-12 bg-orange-600/20 rounded-xl flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-orange-500" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                AI-Powered
              </h3>
              <p className="text-dark-400">
                Smart replies, document OCR, auto-translation for multilingual
                drivers, and more.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="card hover:border-fleet-600 transition-colors">
              <div className="w-12 h-12 bg-blue-600/20 rounded-xl flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-blue-500" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Fleet Groups
              </h3>
              <p className="text-dark-400">
                Create groups for your fleet, dispatch team, or broker network.
                Roles and permissions built-in.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="card hover:border-fleet-600 transition-colors">
              <div className="w-12 h-12 bg-teal-600/20 rounded-xl flex items-center justify-center mb-4">
                <CheckCircle className="w-6 h-6 text-teal-500" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Document Sharing
              </h3>
              <p className="text-dark-400">
                Share BOLs, rate cons, PODs with built-in templates. Digital
                signatures included.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* User Types Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
              For Every Trucking Professional
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card text-center">
              <div className="badge-driver mx-auto mb-4">CDL Driver</div>
              <h3 className="text-lg font-semibold text-white mb-2">Drivers</h3>
              <p className="text-dark-400 text-sm">
                Connect with companies, share location, send PODs, find loads.
              </p>
            </div>
            <div className="card text-center">
              <div className="badge-company mx-auto mb-4">MC Carrier</div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Trucking Companies
              </h3>
              <p className="text-dark-400 text-sm">
                Manage fleet communication, coordinate with brokers, track
                drivers.
              </p>
            </div>
            <div className="card text-center">
              <div className="badge-broker mx-auto mb-4">Broker</div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Freight Brokers
              </h3>
              <p className="text-dark-400 text-sm">
                Quick driver contact, rate negotiations, load coordination.
              </p>
            </div>
            <div className="card text-center">
              <div className="badge-shipper mx-auto mb-4">Shipper</div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Shippers
              </h3>
              <p className="text-dark-400 text-sm">
                Track shipments, communicate with carriers, request updates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-fleet-600 to-fleet-800">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
            Ready to Transform Your
            <br />
            Trucking Communication?
          </h2>
          <p className="text-fleet-100 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of verified trucking professionals who trust
            FleetChat for secure, efficient communication.
          </p>
          <Link
            href="/sign-up"
            className="inline-flex items-center gap-2 bg-white text-fleet-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-fleet-50 transition-colors"
          >
            Get Started Free
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 8l4 4m0 0l-4 4m4-4H3"
              />
            </svg>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-dark-800 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-fleet-600 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-white">FleetChat</span>
            </div>
            <div className="flex gap-6 text-dark-400 text-sm">
              <Link href="/privacy" className="hover:text-white transition-colors">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-white transition-colors">
                Terms
              </Link>
              <Link href="/support" className="hover:text-white transition-colors">
                Support
              </Link>
            </div>
            <div className="text-dark-500 text-sm">
              © 2026 FleetChat. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

