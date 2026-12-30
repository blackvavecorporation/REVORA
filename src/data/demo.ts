// Centralized demo data for the static REVORA demo application.
// All names, phone numbers, emails and records below are fictional sample data.
// Nothing here represents a real customer, lead, vehicle for sale or business record.

import { vehicles, type Vehicle } from "./vehicles";

export type DemoVehicleStatus = "Available" | "Reserved" | "Sold";

export type DemoVehicle = Vehicle & { status: DemoVehicleStatus };

export const demoVehicles: DemoVehicle[] = vehicles.map((vehicle, index) => ({
  ...vehicle,
  status: index % 5 === 0 ? "Sold" : index % 3 === 0 ? "Reserved" : "Available",
}));

export type DemoCustomer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  savedCars: string[];
};

export const demoCustomers: DemoCustomer[] = [
  {
    id: "cust-001",
    name: "Aarav Mehta",
    email: "aarav.mehta@example.com",
    phone: "+91 98765 11111",
    city: "Pune, Maharashtra",
    savedCars: ["hyundai-i20-sportz", "honda-wr-v-zx-cvt"],
  },
  {
    id: "cust-002",
    name: "Priya Sharma",
    email: "priya.sharma@example.com",
    phone: "+91 98765 22222",
    city: "Mumbai, Maharashtra",
    savedCars: ["bmw-5-series-530d"],
  },
];

export type DemoLeadStatus =
  | "New"
  | "Contacted"
  | "Interested"
  | "Visit Scheduled"
  | "Negotiation"
  | "Won"
  | "Lost";

export type DemoLeadSource =
  | "Buy Car"
  | "Sell Car"
  | "Test Drive"
  | "Finance"
  | "Exchange"
  | "Contact Form";

export type DemoLead = {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  interestedVehicle?: string;
  enquiryType: string;
  source: DemoLeadSource;
  message: string;
  createdDate: string;
  assignedTo: string;
  status: DemoLeadStatus;
  followUpDate: string;
  notes: string[];
  timeline: { date: string; text: string }[];
};

export const demoLeads: DemoLead[] = [
  {
    id: "lead-001",
    customerName: "Rohan Verma",
    phone: "+91 98765 33333",
    email: "rohan.verma@example.com",
    interestedVehicle: "BMW 5 Series",
    enquiryType: "Buying a Car",
    source: "Buy Car",
    message: "Interested in the BMW 5 Series. Please share service history.",
    createdDate: "2026-12-15",
    assignedTo: "Anita Rao",
    status: "Visit Scheduled",
    followUpDate: "2026-12-31",
    notes: ["Customer prefers weekend visits."],
    timeline: [{ date: "2026-12-15", text: "Lead created from Buy Car form." }],
  },
  {
    id: "lead-002",
    customerName: "Neha Kapoor",
    phone: "+91 98765 44444",
    email: "neha.kapoor@example.com",
    interestedVehicle: "Hyundai i20",
    enquiryType: "Test Drive",
    source: "Test Drive",
    message: "Would like a test drive for the Hyundai i20.",
    createdDate: "2026-12-18",
    assignedTo: "Vikram Singh",
    status: "New",
    followUpDate: "2026-12-30",
    notes: [],
    timeline: [{ date: "2026-12-18", text: "Lead created from Test Drive request." }],
  },
  {
    id: "lead-003",
    customerName: "Karan Patel",
    phone: "+91 98765 55555",
    email: "karan.patel@example.com",
    interestedVehicle: "Maruti Suzuki Baleno",
    enquiryType: "Selling a Car",
    source: "Sell Car",
    message: "Wants to sell a 2020 Baleno.",
    createdDate: "2026-12-20",
    assignedTo: "Anita Rao",
    status: "Contacted",
    followUpDate: "2027-01-02",
    notes: ["Shared selling process overview."],
    timeline: [{ date: "2026-12-20", text: "Lead created from Sell Your Car form." }],
  },
];

export type DemoStaff = {
  id: string;
  name: string;
  role: "Showroom Owner" | "Manager" | "Sales Executive" | "Inventory Staff";
  email: string;
  status: "Active" | "Inactive";
};

export const demoStaff: DemoStaff[] = [
  { id: "staff-001", name: "Demo Owner", role: "Showroom Owner", email: "owner@example.com", status: "Active" },
  { id: "staff-002", name: "Anita Rao", role: "Manager", email: "anita.rao@example.com", status: "Active" },
  { id: "staff-003", name: "Vikram Singh", role: "Sales Executive", email: "vikram.singh@example.com", status: "Active" },
  { id: "staff-004", name: "Meera Iyer", role: "Inventory Staff", email: "meera.iyer@example.com", status: "Active" },
];

export type DemoActivity = {
  id: string;
  date: string;
  text: string;
};

export const demoActivities: DemoActivity[] = [
  { id: "act-001", date: "2026-12-28", text: "Demo lead created for BMW 5 Series enquiry." },
  { id: "act-002", date: "2026-12-27", text: "Vehicle status changed to Reserved (demo)." },
  { id: "act-003", date: "2026-12-26", text: "Customer saved Hyundai i20 (demo)." },
];

export const demoShowroomSettings = {
  name: "REVORA Demo Showroom",
  phone: "To be confirmed",
  email: "demo@example.com",
  address: "Demo address (not a real showroom)",
  socials: {
    facebook: "",
    instagram: "",
    youtube: "",
    x: "",
    linkedin: "",
  },
};

export const LEAD_STATUSES: DemoLeadStatus[] = [
  "New",
  "Contacted",
  "Interested",
  "Visit Scheduled",
  "Negotiation",
  "Won",
  "Lost",
];