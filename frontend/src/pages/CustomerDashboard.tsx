import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ArrowRight,
  Car,
  ClipboardList,
  Clock,
  Wrench,
} from "lucide-react";
import CustomerNavbar from "../components/CustomerNavbar";
import { getMyBookings } from "../services/booking.service";
import { getMyVehicles } from "../services/vehicle.service";
import type { RootState } from "../redux/store";

import heroImage from "../assets/hero.jpg";
import oilImage from "../assets/service-oil.jpg";
import brakeImage from "../assets/service-brake.jpg";
import tyreImage from "../assets/service-tyre.jpg";
import acImage from "../assets/service-ac.jpg";

interface ServiceCard {
  title: string;
  description: string;
  image: string;
}

const SERVICES: ServiceCard[] = [
  {
    title: "Oil Change",
    description: "Fresh engine oil and filter for a smoother ride.",
    image: oilImage,
  },
  {
    title: "Brake Service",
    description: "Inspection and repair for safe, confident stopping.",
    image: brakeImage,
  },
  {
    title: "Tyre and Wheel Care",
    description: "Alignment, balancing and tyre checks.",
    image: tyreImage,
  },
  {
    title: "AC Service",
    description: "Cooling checks and cleaning for a comfortable cabin.",
    image: acImage,
  },
];

const CustomerDashboard = () => {
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);

  const [vehicleCount, setVehicleCount] = useState<number | null>(null);
  const [bookingCount, setBookingCount] = useState<number | null>(null);
  const [pendingCount, setPendingCount] = useState<number | null>(null);

  useEffect(() => {
    const fetchCounts = async (): Promise<void> => {
      try {
        const [vehiclesResponse, bookingsResponse] = await Promise.all([
          getMyVehicles(),
          getMyBookings(),
        ]);

        setVehicleCount(vehiclesResponse.data.length);
        setBookingCount(bookingsResponse.data.length);
        setPendingCount(
          bookingsResponse.data.filter((b) => b.status === "pending").length
        );
      } catch {
        // Counts stay as "-" if the server is unreachable
      }
    };

    fetchCounts();
  }, []);

  const formatCount = (value: number | null): string =>
    value === null ? "-" : String(value);

  const stats = [
    {
      label: "My vehicles",
      value: formatCount(vehicleCount),
      icon: Car,
    },
    {
      label: "Total bookings",
      value: formatCount(bookingCount),
      icon: ClipboardList,
    },
    {
      label: "Waiting for approval",
      value: formatCount(pendingCount),
      icon: Clock,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <CustomerNavbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl">
          <img
            src={heroImage}
            alt="Mechanic working on a car in a workshop"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/70 to-slate-900/30" />

          <div className="relative px-6 py-14 sm:px-12 sm:py-20 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-medium text-amber-300 ring-1 ring-amber-300/30">
              <Wrench className="h-3.5 w-3.5" />
              Trusted vehicle care
            </span>

            <h1 className="mt-5 text-3xl sm:text-5xl font-bold leading-tight tracking-tight text-white">
              Welcome back{user?.username ? `, ${user.username}` : ""}
            </h1>

            <p className="mt-4 text-base sm:text-lg text-slate-200">
              Book a service in a minute and track your vehicle from drop-off
              to delivery.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("/customer/bookings")}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-amber-500/20 transition-all hover:bg-amber-300 cursor-pointer"
              >
                Book a service
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => navigate("/customer/vehicles")}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-6 py-3 text-sm font-semibold text-white ring-1 ring-white/30 backdrop-blur transition-colors hover:bg-white/20 cursor-pointer"
              >
                My vehicles
              </button>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          {stats.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{value}</p>
                <p className="text-sm text-slate-500">{label}</p>
              </div>
            </div>
          ))}
        </section>

        {/* Services */}
        <section className="mt-12">
          <div className="mb-6">
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              Our popular services
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose a service and book a slot that suits you.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((service) => (
              <button
                key={service.title}
                type="button"
                onClick={() => navigate("/customer/bookings")}
                className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer"
              >
                <div className="h-40 overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>

                <div className="p-5">
                  <h3 className="text-base font-semibold text-slate-900">
                    {service.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-500">
                    {service.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-violet-600">
                    Book now
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default CustomerDashboard;