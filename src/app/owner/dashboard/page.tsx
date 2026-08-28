"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Building, 
  Users, 
  Clock, 
  Wallet, 
  Settings, 
  LogOut, 
  Plus, 
  Minus, 
  Edit, 
  X, 
  Check, 
  Trash2, 
  Loader2,
  Phone,
  Calendar,
  Lock,
  FileText
} from "lucide-react";

interface PG {
  name: string;
}

interface Room {
  id: string;
  sharingType: string;
  priceMonthly: number;
  availableBeds: number;
  genderPreference: string;
  imageUrl?: string;
  images?: string;
  pg: PG;
}

interface Booking {
  id: string;
  studentName: string;
  studentPhone: string;
  amountPaid: number;
  status: string;
  checkInDate: string;
  utr: string;
  room: {
    sharingType: string;
    pg: { name: string };
  };
}

export default function OwnerDashboard() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [ownerName, setOwnerName] = useState("");
  const router = useRouter();

  // Settings profile hooks
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editConfirmPassword, setEditConfirmPassword] = useState("");
  const [editReservationFee, setEditReservationFee] = useState("2000");
  const [settingsLoading, setSettingsLoading] = useState(false);

  // Edit Room modal hooks
  const [showEditRoomModal, setShowEditRoomModal] = useState<Room | null>(null);
  const [editRoomRent, setEditRoomRent] = useState("");
  const [editRoomBeds, setEditRoomBeds] = useState("");
  const [editRoomImages, setEditRoomImages] = useState<string[]>([""]);
  const [roomSaving, setRoomSaving] = useState(false);

  const openEditRoomModal = (room: Room) => {
    setEditRoomRent(room.priceMonthly.toString());
    setEditRoomBeds(room.availableBeds.toString());
    
    let parsedImages = [""];
    if (room.images) {
      parsedImages = room.images.split(",").map(img => img.trim()).filter(Boolean);
    } else if (room.imageUrl) {
      parsedImages = [room.imageUrl];
    }
    
    setEditRoomImages(parsedImages.length > 0 ? parsedImages : [""]);
    setShowEditRoomModal(room);
  };

  const handleAddImageField = () => {
    setEditRoomImages([...editRoomImages, ""]);
  };

  const handleUpdateImageField = (idx: number, value: string) => {
    const updated = [...editRoomImages];
    updated[idx] = value;
    setEditRoomImages(updated);
  };

  const handleRemoveImageField = (idx: number) => {
    const updated = editRoomImages.filter((_, i) => i !== idx);
    setEditRoomImages(updated.length > 0 ? updated : [""]);
  };

  const fetchData = async () => {
    try {
      // 1. Verify session
      const sessionRes = await fetch("/api/auth/session");
      const sessionData = await sessionRes.json();
      if (!sessionRes.ok || !sessionData.user || sessionData.user.role !== "owner") {
        router.push("/login");
        return;
      }
      setOwnerName(sessionData.user.name);
      setEditName(sessionData.user.name);
      setEditPhone(sessionData.user.phone);

      // 2. Fetch rooms
      const roomsRes = await fetch("/api/owner/rooms");
      if (roomsRes.ok) {
        const roomsData = await roomsRes.json();
        setRooms(roomsData);
        if (roomsData.length > 0) {
          setEditReservationFee((roomsData[0]?.pg?.reservationFee ?? 2000).toString());
        }
      }

      // 3. Fetch bookings
      const bookingsRes = await fetch("/api/bookings");
      if (bookingsRes.ok) {
        setBookings(await bookingsRes.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editPassword && editPassword !== editConfirmPassword) {
      alert("New passwords do not match!");
      return;
    }

    setSettingsLoading(true);
    try {
      const res = await fetch("/api/owner/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          phone: editPhone,
          password: editPassword || undefined,
          reservationFee: editReservationFee,
        }),
      });

      if (res.ok) {
        alert("Profile details updated successfully!");
        setShowSettingsModal(false);
        setEditPassword("");
        setEditConfirmPassword("");
        fetchData();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to update profile settings.");
      }
    } catch (err) {
      alert("Connection timeout. Profile could not be updated.");
    } finally {
      setSettingsLoading(false);
    }
  };

  const handleSaveRoomDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showEditRoomModal) return;

    setRoomSaving(true);
    try {
      const res = await fetch("/api/owner/rooms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: showEditRoomModal.id,
          availableBeds: editRoomBeds,
          priceMonthly: editRoomRent,
          images: editRoomImages,
        }),
      });

      if (res.ok) {
        alert("Room details saved successfully!");
        setShowEditRoomModal(null);
        fetchData();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to update room details.");
      }
    } catch (err) {
      alert("Connection timeout. Room details could not be updated.");
    } finally {
      setRoomSaving(false);
    }
  };

  const handleBookingStatus = async (bookingId: string, status: string) => {
    try {
      const res = await fetch("/api/bookings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, status }),
      });

      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateBeds = async (roomId: string, newCount: number) => {
    if (newCount < 0) return;
    try {
      const res = await fetch("/api/owner/rooms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId, availableBeds: newCount }),
      });

      if (res.ok) {
        setRooms((prevRooms) =>
          prevRooms.map((room) =>
            room.id === roomId ? { ...room, availableBeds: newCount } : room
          )
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4 bg-pearl min-h-screen">
        <Loader2 className="animate-spin w-8 h-8 text-midnight/60" />
        <p className="text-xs text-midnight/60 font-semibold tracking-wide">Loading Owner Dashboard...</p>
      </div>
    );
  }

  const totalBedsLeft = rooms.reduce((sum, r) => sum + r.availableBeds, 0);
  const approvedBookings = bookings.filter(b => b.status === "Approved");
  const pendingBookings = bookings.filter(b => b.status === "Pending");
  const totalRevenue = approvedBookings.length * parseFloat(editReservationFee);

  const pgName = rooms.length > 0 ? rooms[0].pg.name : "Your Hostel PG";

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 bg-pearl font-sans text-midnight">
      
      {/* 1. Welcome Header */}
      <div className="bg-white border border-beige/40 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <span className="text-[10px] text-midnight/55 uppercase font-bold tracking-widest block">
            Owner Panel • {pgName}
          </span>
          <h1 className="text-3xl font-sans font-bold text-midnight mt-0.5">Welcome, {ownerName}</h1>
          <p className="text-xs text-midnight/60 font-sans mt-0.5">
            Managing vacancies and reservations for <strong className="font-bold text-midnight">{pgName}</strong>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowSettingsModal(true)}
            className="inline-flex items-center justify-center bg-white border border-beige/45 hover:bg-beige/10 text-midnight font-bold text-xs px-5 py-3 rounded-xl transition-all shadow-xs cursor-pointer uppercase tracking-wider gap-1.5"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Profile Settings</span>
          </button>
          
          <button
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              router.push("/");
              router.refresh();
            }}
            className="inline-flex items-center justify-center bg-red-50 hover:bg-red-100 border border-red-200 text-red-750 font-bold text-xs px-5 py-3 rounded-xl transition-all shadow-xs cursor-pointer uppercase tracking-wider gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* 2. Summary Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        <div className="bg-white border border-beige/40 rounded-2xl p-6 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-midnight/40">
            <span className="text-[9px] font-bold uppercase tracking-wider">Vacant Beds</span>
            <Building className="w-4 h-4 shrink-0" />
          </div>
          <p className="text-3xl font-sans font-bold text-midnight">{totalBedsLeft}</p>
          <span className="text-[9px] text-midnight/50 font-semibold block">Available on platform</span>
        </div>

        <div className="bg-white border border-beige/40 rounded-2xl p-6 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-midnight/40">
            <span className="text-[9px] font-bold uppercase tracking-wider">Guests</span>
            <Users className="w-4 h-4 shrink-0" />
          </div>
          <p className="text-3xl font-sans font-bold text-midnight">{approvedBookings.length}</p>
          <span className="text-[9px] text-midnight/50 font-semibold block">Confirmed check-ins</span>
        </div>

        <div className="bg-white border border-beige/40 rounded-2xl p-6 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-midnight/40">
            <span className="text-[9px] font-bold uppercase tracking-wider">Pending Tasks</span>
            <Clock className="w-4 h-4 shrink-0" />
          </div>
          <p className="text-3xl font-sans font-bold text-midnight">{pendingBookings.length}</p>
          <span className="text-[9px] text-midnight/50 font-semibold block">Awaiting approval</span>
        </div>

        <div className="bg-white border border-beige/40 rounded-2xl p-6 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-midnight/40">
            <span className="text-[9px] font-bold uppercase tracking-wider">Escrow Balance</span>
            <Wallet className="w-4 h-4 shrink-0" />
          </div>
          <p className="text-3xl font-sans font-bold text-midnight">₹{totalRevenue}</p>
          <span className="text-[9px] text-midnight/50 font-semibold block">Token advances locked</span>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recent Bookings Requests */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-beige/40 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="border-b border-beige/25 pb-3">
              <h2 className="text-xl font-sans font-bold text-midnight">Recent Booking Requests</h2>
              <p className="text-xs text-midnight/55 mt-0.5">Approve bookings to lock beds and credit advances to your account</p>
            </div>

            {bookings.length === 0 ? (
              <p className="text-midnight/50 text-xs italic py-8 text-center font-sans">No reservation inquiries received yet.</p>
            ) : (
              <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                {bookings.map((booking) => {
                  const isPending = booking.status === "Pending";
                  const isApproved = booking.status === "Approved";
                  const isNoShow = booking.status === "No-Show";

                  return (
                    <div
                      key={booking.id}
                      className="border border-beige/40 rounded-2xl p-5 bg-beige/5 space-y-4 text-xs sm:text-sm hover:border-midnight/35 transition-colors font-sans"
                    >
                      <div className="flex justify-between items-start flex-wrap gap-2">
                        <div className="space-y-0.5">
                          <p className="font-bold text-midnight">{booking.studentName}</p>
                          <p className="text-[10px] text-midnight/55 font-semibold flex items-center gap-1">
                            <Phone className="w-3 h-3 text-midnight/40" />
                            <span>{booking.studentPhone}</span>
                          </p>
                        </div>
                        
                        <span
                          className={`text-[9px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${
                            isPending
                              ? "bg-white text-midnight border-beige/65 animate-pulse"
                              : isApproved
                              ? "bg-white text-midnight border-beige/65"
                              : isNoShow
                              ? "bg-beige/10 text-midnight/40 border-beige/20"
                              : "bg-red-50 text-red-800 border-red-200"
                          }`}
                        >
                          {booking.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-xs bg-white border border-beige/35 p-4 rounded-xl">
                        <div>
                          <span className="text-[9px] font-bold text-midnight/55 uppercase tracking-wide">Sharing Category</span>
                          <p className="font-bold text-midnight mt-0.5">{booking.room.sharingType} Sharing</p>
                        </div>
                        <div>
                          <span className="text-[9px] font-bold text-midnight/55 uppercase tracking-wide">Expected Check-in</span>
                          <p className="font-bold text-midnight mt-0.5">
                            {new Date(booking.checkInDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="col-span-2 pt-2.5 border-t border-beige/25">
                          <span className="text-[9px] font-bold text-midnight/55 uppercase tracking-wide">Transaction Ref (UTR)</span>
                          <p className="font-mono font-bold text-midnight mt-0.5 select-all">
                            {booking.utr || "Simulated Direct QR"}
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        {isPending && (
                          <>
                            <button
                              onClick={() => handleBookingStatus(booking.id, "Approved")}
                              className="bg-midnight hover:bg-midnight-light text-pearl font-bold text-[10px] py-2 px-4 rounded-lg transition-colors cursor-pointer uppercase tracking-wider flex items-center gap-1 shadow-xs"
                            >
                              <Check className="w-3 h-3 text-pearl" />
                              <span>Accept</span>
                            </button>
                            <button
                              onClick={() => handleBookingStatus(booking.id, "Rejected")}
                              className="bg-white border border-beige/45 hover:bg-beige/10 text-midnight font-bold text-[10px] py-2 px-4 rounded-lg transition-colors cursor-pointer uppercase tracking-wider"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {isApproved && (
                          <button
                            onClick={() => handleBookingStatus(booking.id, "No-Show")}
                            className="inline-flex items-center gap-1.5 bg-white border border-beige/45 hover:bg-beige/10 text-midnight font-bold text-[10px] py-2.5 px-4 rounded-lg transition-colors cursor-pointer uppercase tracking-wider"
                          >
                            <Trash2 className="w-3 h-3 text-midnight/70" />
                            <span>Flag No-Show (Forfeit Escrow)</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Room Inventory Management */}
        <div className="space-y-6">
          <div className="bg-white border border-beige/40 rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="border-b border-beige/25 pb-3">
              <h2 className="text-xl font-sans font-bold text-midnight">Manage Vacancies</h2>
              <p className="text-xs text-midnight/55 mt-0.5">Synchronize available bed counters on the map directory</p>
            </div>

            <div className="space-y-4">
              {rooms.map((room) => (
                <div
                  key={room.id}
                  className="border border-beige/40 rounded-2xl p-4 bg-beige/5 flex items-center justify-between gap-4 text-xs sm:text-sm font-sans"
                >
                  <div className="space-y-1">
                    <p className="font-bold text-midnight leading-tight">
                      {room.sharingType} Sharing ({room.genderPreference})
                    </p>
                    <p className="text-[10px] text-midnight/55 font-semibold">Rent: ₹{room.priceMonthly}/mo</p>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Vacant Counter */}
                    <div className="flex items-center space-x-3 bg-white border border-beige/35 rounded-xl p-1 shadow-xs">
                      <button
                        onClick={() => handleUpdateBeds(room.id, room.availableBeds - 1)}
                        disabled={room.availableBeds <= 0}
                        className={`h-7 w-7 rounded-lg flex items-center justify-center font-bold text-midnight border border-beige/40 hover:bg-beige/10 cursor-pointer ${
                          room.availableBeds <= 0 ? "opacity-30 cursor-not-allowed" : ""
                        }`}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-bold text-midnight w-6 text-center select-none">
                        {room.availableBeds}
                      </span>
                      <button
                        onClick={() => handleUpdateBeds(room.id, room.availableBeds + 1)}
                        className="h-7 w-7 rounded-lg flex items-center justify-center font-bold text-midnight border border-beige/40 hover:bg-beige/10 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Edit Detail */}
                    <button
                      onClick={() => openEditRoomModal(room)}
                      className="h-9 w-9 border border-beige/40 rounded-xl hover:bg-beige/10 text-midnight flex items-center justify-center cursor-pointer transition-colors shadow-xs bg-white"
                      title="Edit details & photos"
                    >
                      <Edit className="w-4 h-4 text-midnight/70" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Profile Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-midnight/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 sm:p-8 shadow-2xl space-y-5 border border-beige/40 text-xs text-midnight font-sans">
            <div className="flex justify-between items-center border-b border-beige/25 pb-3">
              <h3 className="font-sans font-bold text-sm text-midnight">Profile Settings</h3>
              <button
                onClick={() => {
                  setShowSettingsModal(false);
                  setEditPassword("");
                  setEditConfirmPassword("");
                }}
                className="text-midnight/65 hover:text-midnight cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateSettings} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-midnight/75 uppercase tracking-wide">Registered Name</label>
                <input
                  type="text"
                  required
                  className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-midnight/75 uppercase tracking-wide">Mobile Phone Number</label>
                <input
                  type="tel"
                  required
                  className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-midnight/75 uppercase tracking-wide">Escrow Advance Token (₹)</label>
                <input
                  type="number"
                  required
                  className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold font-mono"
                  value={editReservationFee}
                  onChange={(e) => setEditReservationFee(e.target.value)}
                />
                <span className="text-[9px] text-midnight/55 block font-sans">
                  The advance reservation token held in escrow by the platform.
                </span>
              </div>

              <div className="border-t border-beige/25 pt-3 space-y-3">
                <span className="font-bold text-[9px] text-midnight/60 uppercase tracking-widest block">
                  Change Password (Optional)
                </span>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-midnight/75 uppercase tracking-wide">New Password</label>
                    <input
                      type="password"
                      placeholder="Leave blank to keep current"
                      className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight"
                      value={editPassword}
                      onChange={(e) => setEditPassword(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-midnight/75 uppercase tracking-wide">Confirm New Password</label>
                    <input
                      type="password"
                      placeholder="Confirm new password"
                      className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight"
                      value={editConfirmPassword}
                      onChange={(e) => setEditConfirmPassword(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={settingsLoading}
                className="w-full bg-midnight hover:bg-midnight-light text-pearl font-bold py-3.5 rounded-xl text-xs mt-6 transition-colors cursor-pointer uppercase tracking-wider shadow-xs"
              >
                {settingsLoading ? "Saving Settings..." : "Save Profile Settings"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Room Modal */}
      {showEditRoomModal && (
        <div className="fixed inset-0 z-50 bg-midnight/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 sm:p-8 shadow-2xl space-y-5 border border-beige/40 text-xs text-midnight font-sans">
            <div className="flex justify-between items-center border-b border-beige/25 pb-3">
              <h3 className="font-sans font-bold text-sm text-midnight">
                Edit {showEditRoomModal.sharingType} Sharing Details
              </h3>
              <button
                onClick={() => setShowEditRoomModal(null)}
                className="text-midnight/65 hover:text-midnight cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRoomDetails} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-midnight/75 uppercase tracking-wide">Monthly Room Rent (₹/mo)</label>
                <input
                  type="number"
                  required
                  className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold font-mono"
                  value={editRoomRent}
                  onChange={(e) => setEditRoomRent(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-midnight/75 uppercase tracking-wide">Beds Available</label>
                <input
                  type="number"
                  required
                  className="w-full bg-beige/10 border border-beige/40 rounded-xl p-3 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold font-mono"
                  value={editRoomBeds}
                  onChange={(e) => setEditRoomBeds(e.target.value)}
                />
              </div>

              <div className="space-y-3 border-t border-beige/25 pt-4">
                <div className="flex justify-between items-center">
                  <label className="block text-[10px] font-bold text-midnight/75 uppercase tracking-wide">Room Setup Images</label>
                  <button
                    type="button"
                    onClick={handleAddImageField}
                    className="text-[9px] text-midnight hover:underline font-extrabold cursor-pointer uppercase tracking-wider"
                  >
                    Add Image URL
                  </button>
                </div>
                
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {editRoomImages.map((url, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input
                        type="url"
                        required
                        placeholder="https://images.unsplash.com/photo-..."
                        className="flex-grow bg-beige/10 border border-beige/40 rounded-xl p-2.5 text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight"
                        value={url}
                        onChange={(e) => handleUpdateImageField(idx, e.target.value)}
                      />
                      {editRoomImages.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveImageField(idx)}
                          className="text-red-500 hover:text-red-700 text-xs font-bold p-2 cursor-pointer"
                          title="Remove image"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <span className="text-[9px] text-midnight/50 block leading-normal">
                  Provide multiple images to showcase bed quality, study tables, and ventilation.
                </span>
              </div>

              {/* Image Preview Grid */}
              {editRoomImages.filter(Boolean).length > 0 && (
                <div className="grid grid-cols-3 gap-2 border border-beige/35 rounded-xl p-2 bg-beige/5 max-h-24 overflow-y-auto">
                  {editRoomImages.filter(Boolean).map((url, idx) => (
                    <div key={idx} className="h-14 rounded-lg overflow-hidden border border-beige/30 bg-white flex items-center justify-center">
                      <img
                        src={url}
                        alt={`Preview ${idx + 1}`}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "/room-1.jpg";
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              <button
                type="submit"
                disabled={roomSaving}
                className="w-full bg-midnight hover:bg-midnight-light text-pearl font-bold py-3.5 rounded-xl text-xs mt-6 transition-colors cursor-pointer uppercase tracking-wider shadow-xs"
              >
                {roomSaving ? "Saving Room Details..." : "Save Room Details"}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
