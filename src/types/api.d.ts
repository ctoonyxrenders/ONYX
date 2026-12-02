import projectData from "@/sanity/schemaTypes/projectData";
import type { SafetyWarning } from "@/lib/chatSafety";
import type { InvoicePaymentState } from "@/lib/paymentState";

interface ClientInfo {
  photo: string;
  name: string;
  email: string;
}

interface Project {
  id: string;
  title: string;
  client: ClientInfo;
  status: "ongoing" | "completed";
  date: {
    start: string; // ISO date string
    end: string; // ISO date string
  };
  budget: number; // in USD for example
  description: string;
}

interface CreateProject {
  client: { id: string; name: string; email: string }[];
  project: string;
  description: string;
  status: "Ongoing" | "Completed" | "Pending";
  startDate: Date;
  endDate: Date;
  budget: number;
  currency: string;
}

interface InvitesApi {
  id: string;
  clientEmail: string;
  startDate: string;
  endDate: string;
  status: "active" | "expired";
}
interface Invite {
  _id: string;
  email: string;
  expiredAt: string; // ISO date string
  used: "used" | "not-used";
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  __v: number;
  sendDate: string; // ISO date string
  isRegister: "yes" | "no";
  status: "expire" | "active" | "pending" | "not-sent"; // not-sent: email never confirmed (unusable)
}
interface InviteResponse {
  data: Invite[];
}


interface InvoiceType {
  invoiceId: string;
  client: {
    picture: string;
    name: string;
    email: string;
  };
  project: string;
  amount: string;
  status: "paid" | "unpaid";
}
export interface Project {
  _id: string;
  title: string;
  description: string;
  clientId: string | null;
}

export interface Invoice {
  _id: string;
  safetyWarning?: SafetyWarning; // P2: client-only warning on Studio text (set by the server)
  projectId: Project;
  amount: number;
  status: "unpaid" | "paid"; // you can expand as needed
  payment?: InvoicePaymentState; // Stripe refunds / disputes (state only); status stays "paid"
  issueDate: string; // ISO date string
  dueDate: string; // ISO date string
  isDeleted: string;
  description: string;
  currency: string;
  invoiceNumber?: string; // permanent, e.g. "INV-10001"; absent on invoices created before numbering
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  __v: number;
}

export interface InvoiceResponse {
  data: Invoice[];
}
// Only the fields the admin changed are sent (see lib/invoiceForm.ts); the project never changes.
interface EditInvoiceBody {
  amount?: number; // never sent for paid invoices (locked)
  currency?: string; // never sent for paid invoices (locked)
  status?: "unpaid" | "paid";
  issueDate?: string; // calendar day, "YYYY-MM-DD"
  dueDate?: string; // calendar day, "YYYY-MM-DD"
  description?: string;
}

// types/api.types.ts
// CLient API response types
interface ClientProject {
  safetyWarning?: SafetyWarning; // P2: client-only warning on Studio-written text (set by the server)
  id: string;
  _id?: string; // what the server actually sends (MongoDB id)
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  budget: number;
  currency?: string; // the project's own currency code (e.g. "USD")
  status: "pending" | "ongoing" | "completed";
}
interface ClientProfile {
  _id: string;
  name: string;
  email: string;
  profilePic: string;
  companyName: string;
  companyLogo: string;
  address: string;
  phoneNo: string;
  role: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}



// Meta type
export interface Meta {

  totalitems: number;
  itemsperpage: number;
  currentpage: number;
  totalpage: number;
  hasMore?: boolean;
  nextCursor?: string;
}

// Generic API response type
export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T | null;
  meta?: Meta | null;
}

// Options for wrapper
export interface ApiWrapperOptions {
  showToast?: boolean; // default = false
}

// Wrapper return type
export interface ApiWrapperResult<T> {
  data: T | null;
  error: string | null;
  success: boolean;
  meta?: Meta | null;
}

interface CreateClientBody {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  companyName: string;
  address: string;
  phoneNo: string;
  role: "admin";
}

interface UserApiResponse {
  name: string;
  email: string;
  password: string;
  profilePic: string;
  companyName: string;
  address: string;
  phoneNo: string;
  role: string;
  _id: string;
  createdAt: string;
  updatedAt: string;
  companyLogo: string;
  __v: number;
}

type GetAllClientsApiResponse = UserApiResponse[];

interface RegisterClientBody {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  profilePic: string;
  companyName: string;
  companyLogo: string;
  address: string;
  phoneNo: string;
  role: string;
  token: string;
}
interface CreateInvoiceBody {
  projectId: string;
  amount: number;
  status: "unpaid" | "paid"; // matches the backend invoice schema
  issueDate: string; // e.g. "2025-08-20"
  dueDate: string; // e.g. "2025-09-05"
  description: string;
  currency: string; // could be restricted to "USD" | "EUR" | ...
  requestId?: string; // one per create attempt; a retried request returns the same invoice
}

interface CreateProjectBody {
  clientId: string;
  title: string;
  description: string;
  status: string;
  budget: number;
  currency: string;
  startDate: string;
  endDate: string;
}

// Editing a project never changes its client (fixed at creation).
type UpdateProjectBody = Omit<CreateProjectBody, "clientId" | "endDate"> & { endDate: string | null };

type client = {
  _id: string;
  name: string;
  email: string;
  profilePic: string;
}
interface PaymentRequestData {
  amount: number;
  projectName: string;
  id: string;
}
interface PaymentResponse {
  id: string;
  url: string;
}
interface InvoiceRequest {
  _id: string;
}
interface ProjectApiResponse {
  safetyWarning?: SafetyWarning; // P2: client-only warning on Studio text (set by the server)
  clientId: client | null;
  title: string;
  description: string;
  status: string;
  budget: number;
  isDeleted: boolean;
  currency: string;
  startDate: string;
  endDate: string;
  _id: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}
interface InsightsApiResponse {
  totalProjects: number;
  completedProjects: number;
  ongoingProjects: number;
  pendingProjects: number;
}

interface UpdateAdminBody {
  companyName: string;
  address: string;
  phoneNo: string;
  name: string;
}

interface AdminInsightsApiResponse {
  clients: number;
  projects: {
    total: number;
    completed: number;
    ongoing: number;
  };
  invoices: {
    total: number;
    completed: number;
    pending: number;
  };
  payments: {
    // One line per currency; amounts in different currencies are never added together.
    // paidOnDeleted: part of `paid` received on invoices whose project (or the invoice) was deleted later
    byCurrency: { currency: string; count: number; total: number; paid: number; unpaid: number; paidOnDeleted?: number }[];
  };
  invites: {
    total: number;
    accepted: number;
    pending: number;
    expired: number;
  };
}


// Chat Api Types goes here
interface ConversationApiResponse {
  clientLastSeen: string | null;
  adminLastSeen: string | null;
  _id: string;
  clientId: {
    _id: string;
    name: string;
    profilePic: string;
  };
  lastMessage: {
    _id: string;
    type: "text" | "file";
    content: string;
    status: "sent" | "received" | "read";
    createdAt: string;
  };
  adminUnread: number;
  clientUnread: number;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

interface AllConversationApiResponse {
  _id: string;
  clientId: {
    _id: string;
    name: string;
    email: string;
    profilePic: string;
  };
  lastMessage: {
    _id: string;
    conversationId: string;
    senderId: {
      _id: string;
      name: string;
      role: string;
    };

    type: "text" | "file" | "video" | "image" | "project" | "invoice";
    content: string;
    metaData: {
      text: string;
    };
    status: "sent" | "received" | "read";
    createdAt: string;
    updatedAt: string;
    __v: number;
  };
  clientLastSeen: string | null;
  adminLastSeen: string | null;
  adminUnread: number;
  clientUnread: number;
  createdAt: string;
  updatedAt: string;
  __v: number;
}



interface MessageType {
  _id: string;
  conversationId: string;
  senderId: {
    _id: string;
    name: string;
    profilePic: string;
    role: string;
  };
  type: "text" | "file" | "video" | "image" | "project" | "invoice" | "projectFile";
  content: string;
  fileUrl: string;
  metadata: {
    text: string;
    projectFile?: ProjectFileRef; // type "projectFile": a checked project file, referenced by ID
  };
  status: "sent" | "received" | "read";
  createdAt: string;
  updatedAt: string;
  __v: number;
}

interface Client {
  _id: string;
  name: string;
  email: string;
  profilePic: string;
}

export interface GetAllMessageOfConversation {
  messages: Message[];
  client: Client;
  // Up to when each side has viewed the conversation (server), the source of "Read" receipts.
  readState?: { adminLastSeen: string | null; clientLastSeen: string | null };
}


interface ProjectContentMessage {
  _id: string;
  name: string;
}

// The content of an invoice chat card, as stored with the message (backend sendInvoiceMessage).
interface InvoiceContentMessage {
  _id: string;
  invoiceNumber?: string;
  projectName?: string;
}

interface InvoiceContentRenderMessage {
  _id: string;
  status: string;
  description: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  adminLink: string;
  clientLink: string;
  projectName: string;
  projectDescription: string;
}

// Large project files (SKP, RVT, DWG, ZIP up to 1 GB)
export type ProjectFileStatus = "pending" | "uploaded" | "validating" | "clean" | "rejected" | "failed" | "cancelled" | "expired" | "deleted";
export interface ProjectFile {
  id: string;
  projectId: string;
  name: string;
  ext: string;
  size: number;
  status: ProjectFileStatus;
  format: string | null;
  message: string | null; // why a file was rejected / couldn't be checked (safe to show)
  uploadedBy: "admin" | "client";
  mine: boolean;
  createdAt: string;
}
export interface ProjectFilesList {
  files: ProjectFile[];
  usage: { bytes: number; files: number };
  quotaBytes: number | null; // null = no limit
}
// A project file shared in chat: an ID plus display details (never a link — links are made on click).
export interface ProjectFileRef {
  id: string;
  name: string;
  size: number;
  ext: string;
  format: string | null;
  projectId: string;
  projectTitle: string;
}
export interface AttachableProjectFile extends ProjectFile {
  projectTitle: string;
}
export interface FilesConfig {
  enabled: boolean;
  types: string[];
  maxFileBytes: number;
  partSize: number;
  clientsCanDelete: boolean;
  isAdmin: boolean;
}
