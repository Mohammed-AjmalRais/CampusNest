"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  Building, 
  MapPin, 
  User, 
  Phone, 
  Wifi, 
  Coffee, 
  Camera, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  Compass, 
  Home, 
  Info,
  DollarSign
} from "lucide-react";

export default function PartnerRegistration() {
  const [hostelName, setHostelName] = useState("");
  const [address, setAddress] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [distanceKm, setDistanceKm] = useState("0.5");
  const [description, setDescription] = useState("");
  const [locationUrl, setLocationUrl] = useState("");
  
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [sharingTypes, setSharingTypes] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState("");

  // Amenities checklist
  const [wifi, setWifi] = useState(true);
  const [meals, setMeals] = useState(true);
  const [laundry, setLaundry] = useState(false);
  const [cctv, setCctv] = useState(false);
  const [ac, setAc] = useState(false);
  const [backup, setBackup] = useState(false);
  const [roWater, setRoWater] = useState(true);
  const [security, setSecurity] = useState(false);

  // Labeled Image fields
  const [coverImg, setCoverImg] = useState("");
  const [washroomImg, setWashroomImg] = useState("");
  const [roomImg, setRoomImg] = useState("");
  const [messImg, setMessImg] = useState("");
  const [studyImg, setStudyImg] = useState("");

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleCheckboxChange = (type: string) => {
    setSharingTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (sharingTypes.length === 0) {
      setError("Please select at least one Room Sharing Type.");
      setLoading(false);
      return;
    }

    if (!coverImg) {
      setError("Please provide at least a Cover Image URL.");
      setLoading(false);
      return;
    }

    const phoneDigits = ownerPhone.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      setError("Please enter a valid 10-digit Indian phone number (starting with 6-9, no spaces or special symbols) for the owner.");
      setLoading(false);
      return;
    }

    // Compose amenities list
    const amenitiesArr: string[] = [];
    if (wifi) amenitiesArr.push("WiFi");
    if (meals) amenitiesArr.push("Meals");
    if (laundry) amenitiesArr.push("Laundry");
    if (cctv) amenitiesArr.push("CCTV");
    if (ac) amenitiesArr.push("AC");
    if (backup) amenitiesArr.push("PowerBackup");
    if (roWater) amenitiesArr.push("RO Water");
    if (security) amenitiesArr.push("Security");
    const amenitiesStr = amenitiesArr.join(", ");

    // Compose images gallery list
    const imagesArr = [coverImg, washroomImg, roomImg, messImg, studyImg].filter(Boolean);
    const imagesStr = imagesArr.join(",");

    try {
      const res = await fetch("/api/partner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hostelName,
          address,
          collegeName,
          distanceKm: parseFloat(distanceKm) || 0.5,
          description,
          locationUrl,
          ownerName,
          ownerPhone,
          sharingTypes: sharingTypes.join(", "),
          priceRange,
          amenities: amenitiesStr,
          imageUrl: coverImg,
          images: imagesStr,
        }),
      });

      if (res.ok) {
        setSuccess(true);
      } else {
        const data = await res.json();
        setError(data.error || "Submission failed. Please try again.");
      }
    } catch (err) {
      setError("Failed to connect to platform server. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto my-12 px-4 bg-pearl font-sans text-midnight">
      
      {/* 1. Header Banner */}
      <div className="bg-midnight rounded-t-3xl p-8 text-pearl text-center border border-midnight-light/50">
        <span className="text-[9px] font-extrabold uppercase tracking-wider bg-pearl/15 text-pearl py-1.5 px-4 rounded-full">
          Ambassadors & Landlords
        </span>
        <h1 className="text-3xl font-sans font-bold mt-4 text-pearl">CampusNest Ambassador Portal</h1>
        <p className="text-xs text-cream/70 mt-2 max-w-lg mx-auto leading-relaxed font-sans">
          Submit minor hostel details, coordinates, and photos. Super admin reviews submissions directly and deploys them to the live map with a single click.
        </p>
      </div>

      {/* 2. Content Form Body */}
      <div className="bg-white border-x border-b border-beige/40 rounded-b-3xl p-6 sm:p-10 shadow-sm">
        {success ? (
          <div className="text-center py-10 space-y-6">
            <div className="w-16 h-16 bg-beige/30 text-midnight rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-sans font-bold text-midnight">Hostel Registered</h2>
              <p className="text-xs sm:text-sm text-midnight/60 max-w-sm mx-auto leading-relaxed">
                Your detailed submission for <strong className="font-bold text-midnight">{hostelName}</strong> has been registered. It will go live once verified by the platform operator.
              </p>
            </div>
            <div className="pt-4 flex gap-3 justify-center">
              <Link
                href="/"
                className="bg-midnight hover:bg-midnight-light text-pearl font-bold text-xs px-6 py-3.5 rounded-xl transition-all shadow-xs cursor-pointer uppercase tracking-wider"
              >
                Go to Homepage
              </Link>
              <button
                onClick={() => {
                  setSuccess(false);
                  setHostelName("");
                  setAddress("");
                  setCollegeName("");
                  setDistanceKm("0.5");
                  setDescription("");
                  setLocationUrl("");
                  setOwnerName("");
                  setOwnerPhone("");
                  setSharingTypes([]);
                  setPriceRange("");
                  setCoverImg("");
                  setWashroomImg("");
                  setRoomImg("");
                  setMessImg("");
                  setStudyImg("");
                }}
                className="bg-white border border-beige/45 hover:bg-beige/10 text-midnight font-bold text-xs px-6 py-3.5 rounded-xl transition-all shadow-xs cursor-pointer uppercase tracking-wider"
              >
                Submit New Form
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Section 1: Hostel Basic Info */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-midnight/70 uppercase tracking-widest border-b border-beige/25 pb-2">1. Basic Hostel Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-midnight/70 uppercase tracking-wider">Hostel/PG Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Raja Reddy Boys Hostel"
                    className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold"
                    value={hostelName}
                    onChange={(e) => setHostelName(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-midnight/70 uppercase tracking-wider">Target Proximity College</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. RGMCET campus outskirts"
                    className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold"
                    value={collegeName}
                    onChange={(e) => setCollegeName(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-midnight/70 uppercase tracking-wider">Distance to Gate (in KM)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    placeholder="e.g. 0.3"
                    className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold"
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-midnight/70 uppercase tracking-wider">Maps Coordinates Link</label>
                  <input
                    type="url"
                    required
                    placeholder="e.g. https://maps.google.com/?q=..."
                    className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold"
                    value={locationUrl}
                    onChange={(e) => setLocationUrl(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-midnight/70 uppercase tracking-wider">Full Address / Detailed Landmark</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Opp. RGMCET Gate, Beside Hanuman Mandir"
                  className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-midnight/70 uppercase tracking-wider">Detailed Description (curfew, key rules)</label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. Telugu food menu, power backup is on from 6 PM to 10 PM. No outside guests allowed past 9 PM."
                  className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            {/* Section 2: Landlord & Rent Details */}
            <div className="space-y-4 border-t border-beige/25 pt-6">
              <h3 className="text-xs font-bold text-midnight/70 uppercase tracking-widest border-b border-beige/25 pb-2">2. Landlord & Rent Pricing</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-midnight/70 uppercase tracking-wider">Landlord Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Reddy"
                    className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-midnight/70 uppercase tracking-wider">Owner Contact Phone</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9876543210"
                    className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold"
                    value={ownerPhone}
                    onChange={(e) => setOwnerPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-midnight/70 uppercase tracking-wider">Available Sharing Categories</label>
                  <div className="flex gap-4">
                    {["Single", "Double", "Triple"].map((type) => (
                      <label key={type} className="flex items-center gap-2 text-xs cursor-pointer select-none">
                        <input
                          type="checkbox"
                          className="rounded border-beige/45 text-midnight focus:ring-midnight cursor-pointer h-4 w-4"
                          checked={sharingTypes.includes(type)}
                          onChange={() => handleCheckboxChange(type)}
                        />
                        <span className="font-semibold text-midnight">{type}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-midnight/70 uppercase tracking-wider">Monthly Rent Range</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ₹4200 - ₹5000"
                    className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold"
                    value={priceRange}
                    onChange={(e) => setPriceRange(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Amenities checklist */}
            <div className="space-y-4 border-t border-beige/25 pt-6">
              <h3 className="text-xs font-bold text-midnight/70 uppercase tracking-widest border-b border-beige/25 pb-2">3. Amenities Offered</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <label className="flex items-center gap-2 text-xs cursor-pointer select-none font-semibold text-midnight">
                  <input type="checkbox" checked={wifi} onChange={(e) => setWifi(e.target.checked)} className="rounded border-beige/45 text-midnight focus:ring-midnight h-4 w-4 cursor-pointer" />
                  <span>Wi-Fi Enabled</span>
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer select-none font-semibold text-midnight">
                  <input type="checkbox" checked={meals} onChange={(e) => setMeals(e.target.checked)} className="rounded border-beige/45 text-midnight focus:ring-midnight h-4 w-4 cursor-pointer" />
                  <span>Meals Included</span>
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer select-none font-semibold text-midnight">
                  <input type="checkbox" checked={laundry} onChange={(e) => setLaundry(e.target.checked)} className="rounded border-beige/45 text-midnight focus:ring-midnight h-4 w-4 cursor-pointer" />
                  <span>Washing Machine</span>
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer select-none font-semibold text-midnight">
                  <input type="checkbox" checked={cctv} onChange={(e) => setCctv(e.target.checked)} className="rounded border-beige/45 text-midnight focus:ring-midnight h-4 w-4 cursor-pointer" />
                  <span>CCTV Security</span>
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer select-none font-semibold text-midnight">
                  <input type="checkbox" checked={ac} onChange={(e) => setAc(e.target.checked)} className="rounded border-beige/45 text-midnight focus:ring-midnight h-4 w-4 cursor-pointer" />
                  <span>Air Conditioning</span>
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer select-none font-semibold text-midnight">
                  <input type="checkbox" checked={backup} onChange={(e) => setBackup(e.target.checked)} className="rounded border-beige/45 text-midnight focus:ring-midnight h-4 w-4 cursor-pointer" />
                  <span>Power Backup</span>
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer select-none font-semibold text-midnight">
                  <input type="checkbox" checked={roWater} onChange={(e) => setRoWater(e.target.checked)} className="rounded border-beige/45 text-midnight focus:ring-midnight h-4 w-4 cursor-pointer" />
                  <span>RO Water Purifier</span>
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer select-none font-semibold text-midnight">
                  <input type="checkbox" checked={security} onChange={(e) => setSecurity(e.target.checked)} className="rounded border-beige/45 text-midnight focus:ring-midnight h-4 w-4 cursor-pointer" />
                  <span>Security Guard</span>
                </label>
              </div>
            </div>

            {/* Section 4: Labeled Image URLs */}
            <div className="space-y-4 border-t border-beige/25 pt-6">
              <h3 className="text-xs font-bold text-midnight/70 uppercase tracking-widest border-b border-beige/25 pb-2">4. Hostel Photo Gallery URLs</h3>
              <p className="text-[10px] text-midnight/50 leading-relaxed font-sans flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-midnight/40 shrink-0" />
                <span>Paste public image links (e.g. Imgur, Cloudinary) to verify washroom cleanliness and mess layouts.</span>
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-midnight/70 uppercase tracking-wider">Main Cover Photo URL *</label>
                  <input
                    type="url"
                    required
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold"
                    value={coverImg}
                    onChange={(e) => setCoverImg(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-midnight/70 uppercase tracking-wider">Washroom / Bathroom View URL</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold"
                    value={washroomImg}
                    onChange={(e) => setWashroomImg(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-midnight/70 uppercase tracking-wider">Bed / Room View URL</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold"
                    value={roomImg}
                    onChange={(e) => setRoomImg(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-midnight/70 uppercase tracking-wider">Dining / Canteen View URL</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold"
                    value={messImg}
                    onChange={(e) => setMessImg(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-midnight/70 uppercase tracking-wider">Study Space / Desk View URL</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold"
                    value={studyImg}
                    onChange={(e) => setStudyImg(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-midnight hover:bg-midnight-light text-pearl font-bold py-4 rounded-xl text-xs mt-6 transition-all shadow-xs cursor-pointer text-center uppercase tracking-wider flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin w-4 h-4" />
                  <span>Submitting Coordinates & Details...</span>
                </>
              ) : (
                <span>Submit Form & Verify Coordinates</span>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
