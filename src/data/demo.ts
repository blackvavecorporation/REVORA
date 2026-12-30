// Centralized demo data for the static REVORA demo application.
// All names, phone numbers, emails and records below are fictional sample data.
// Nothing here represents a real customer, lead, vehicle for sale or business record.

import { vehicles, type Vehicle } from "./vehicles";

export type DemoVehicleStatus = "Available" | "Reserved" | "Sold";

export type DemoVehicle = Vehicle & { status: DemoVehicleStatus };

export const demoVehicles: DemoVehicle[] = vehicles.map((vehicle, index) => ({
  ...vehicle,
  status: index % 7 === 0 ? "Sold" : index % 4 === 0 ? "Reserved" : "Available",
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
    city: "Hyderabad, Telangana",
    savedCars: ["hyundai-i20-sportz", "honda-wr-v-zx-cvt", "bmw-4-series-430i"],
  },
  {
    id: "cust-002",
    name: "Priya Sharma",
    email: "priya.sharma@example.com",
    phone: "+91 98765 22222",
    city: "Hyderabad, Telangana",
    savedCars: ["bmw-5-series-530d", "audi-a7-55-tfsi"],
  },
  {
    id: "cust-003",
    name: "Rohan Verma",
    email: "rohan.verma@example.com",
    phone: "+91 98765 33333",
    city: "Secunderabad, Telangana",
    savedCars: ["toyota-land-cruiser-prado"],
  },
  {
    id: "cust-004",
    name: "Ananya Reddy",
    email: "ananya.reddy@example.com",
    phone: "+91 98765 44444",
    city: "Hyderabad, Telangana",
    savedCars: ["lexus-es-300h", "porsche-panamera-4"],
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
    message: "Interested in the BMW 5 Series. Please share service history and inspection details.",
    createdDate: "2026-12-15",
    assignedTo: "Anita Rao",
    status: "Visit Scheduled",
    followUpDate: "2026-12-31",
    notes: ["Customer prefers weekend visits.", "Demo lead created from Buy Car form."],
    timeline: [{ date: "2026-12-15", text: "Lead created from Buy Car enquiry." }],
  },
  {
    id: "lead-002",
    customerName: "Neha Kapoor",
    phone: "+91 98765 55555",
    email: "neha.kapoor@example.com",
    interestedVehicle: "Hyundai i20",
    enquiryType: "Test Drive",
    source: "Test Drive",
    message: "Would like a test drive for the Hyundai i20 in Hyderabad.",
    createdDate: "2026-12-18",
    assignedTo: "Vikram Singh",
    status: "New",
    followUpDate: "2026-12-30",
    notes: ["Requested an evening slot."],
    timeline: [{ date: "2026-12-18", text: "Lead created from Test Drive request." }],
  },
  {
    id: "lead-003",
    customerName: "Karan Patel",
    phone: "+91 98765 66666",
    email: "karan.patel@example.com",
    interestedVehicle: "Maruti Suzuki Baleno",
    enquiryType: "Selling a Car",
    source: "Sell Car",
    message: "Wants to sell a 2020 Baleno. Shared photos and service records.",
    createdDate: "2026-12-20",
    assignedTo: "Anita Rao",
    status: "Contacted",
    followUpDate: "2027-01-02",
    notes: ["Shared selling process overview."],
    timeline: [{ date: "2026-12-20", text: "Lead created from Sell Your Car form." }],
  },
  {
    id: "lead-004",
    customerName: "Ananya Reddy",
    phone: "+91 98765 44444",
    email: "ananya.reddy@example.com",
    interestedVehicle: "Audi A7",
    enquiryType: "Finance",
    source: "Finance",
    message: "Looking for finance options for a premium used car.",
    createdDate: "2026-12-21",
    assignedTo: "Vikram Singh",
    status: "Interested",
    followUpDate: "2026-12-29",
    notes: ["Demo finance enquiry recorded."],
    timeline: [{ date: "2026-12-21", text: "Lead created from Finance enquiry." }],
  },
  {
    id: "lead-005",
    customerName: "Suresh Kumar",
    phone: "+91 98765 77777",
    email: "suresh.kumar@example.com",
    interestedVehicle: "Toyota Land Cruiser Prado",
    enquiryType: "Exchange",
    source: "Exchange",
    message: "Wants to exchange an older SUV for a larger family vehicle.",
    createdDate: "2026-12-22",
    assignedTo: "Meera Iyer",
    status: "New",
    followUpDate: "2026-12-31",
    notes: ["Demo exchange enquiry recorded."],
    timeline: [{ date: "2026-12-22", text: "Lead created from Exchange enquiry." }],
  },
  {
    id: "lead-006",
    customerName: "Vikram Rao",
    phone: "+91 98765 88888",
    email: "vikram.rao@example.com",
    interestedVehicle: "Honda WR-V",
    enquiryType: "Buying a Car",
    source: "Buy Car",
    message: "Asked for a test drive and ownership transfer details.",
    createdDate: "2026-12-23",
    assignedTo: "Vikram Singh",
    status: "Contacted",
    followUpDate: "2027-01-03",
    notes: ["Customer prefers a compact SUV."],
    timeline: [{ date: "2026-12-23", text: "Lead created from Buy Car enquiry." }],
  },
  {
    id: "lead-007",
    customerName: "Priya Sharma",
    phone: "+91 98765 22222",
    email: "priya.sharma@example.com",
    interestedVehicle: "Lexus ES",
    enquiryType: "Test Drive",
    source: "Test Drive",
    message: "Would like to test drive the Lexus ES on a weekend.",
    createdDate: "2026-12-24",
    assignedTo: "Anita Rao",
    status: "Visit Scheduled",
    followUpDate: "2027-01-04",
    notes: ["Weekend slot requested."],
    timeline: [{ date: "2026-12-24", text: "Lead created from Test Drive request." }],
  },
  {
    id: "lead-008",
    customerName: "Arjun Das",
    phone: "+91 98765 99999",
    email: "arjun.das@example.com",
    interestedVehicle: "Porsche Panamera",
    enquiryType: "Selling a Car",
    source: "Sell Car",
    message: "Wants to sell a 2018 Panamera and upgrade to a newer model.",
    createdDate: "2026-12-25",
    assignedTo: "Anita Rao",
    status: "Negotiation",
    followUpDate: "2027-01-05",
    notes: ["High-value sale discussion."],
    timeline: [{ date: "2026-12-25", text: "Lead created from Sell Your Car form." }],
  },
  {
    id: "lead-009",
    customerName: "Meera Nair",
    phone: "+91 98765 10101",
    email: "meera.nair@example.com",
    interestedVehicle: undefined,
    enquiryType: "General Enquiry",
    source: "Contact Form",
    message: "Asked about showroom visiting hours and document requirements.",
    createdDate: "2026-12-26",
    assignedTo: "Demo Sales Executive",
    status: "New",
    followUpDate: "2026-12-30",
    notes: ["General contact enquiry."],
    timeline: [{ date: "2026-12-26", text: "Lead created from Contact Form." }],
  },
  {
    id: "lead-010",
    customerName: "Demo Customer",
    phone: "+91 98765 00000",
    email: "customer@revora.demo",
    interestedVehicle: "BMW 4 Series",
    enquiryType: "Buying a Car",
    source: "Buy Car",
    message: "Demo customer saved and enquired about the BMW 4 Series.",
    createdDate: "2026-12-27",
    assignedTo: "Vikram Singh",
    status: "Interested",
    followUpDate: "2027-01-06",
    notes: ["Demo customer record."],
    timeline: [{ date: "2026-12-27", text: "Lead created from demo customer activity." }],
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
  { id: "act-004", date: "2026-12-25", text: "Demo customer profile loaded." },
  { id: "act-005", date: "2026-12-24", text: "Showroom settings viewed in demo mode." },
];

export const demoShowroomSettings = {
  name: "REVORA Motors Demo Showroom",
  phone: "To be confirmed",
  email: "demo@example.com",
  address: "Demo showroom, Hyderabad, Telangana (sample data only)",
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