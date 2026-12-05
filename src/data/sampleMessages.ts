import type { ApproachChannel } from '../utils/scamAnalysis';

export interface DemoPreset {
  id: string;
  label: string;
  channel: ApproachChannel;
  text: string;
}

export const DEMO_PRESETS: ReadonlyArray<DemoPreset> = [
  {
    id: 'fake-job-offer',
    label: 'Fake Job Offer',
    channel: 'Job / Offer',
    text: "Congrats! You're shortlisted for Remote Data Analyst at GlobalTech India (₹45,000/mo). Pay ₹999 refundable onboarding kit fee at globaltech-careers-pay.in today to lock your slot.",
  },
  {
    id: 'bank-kyc-freeze',
    label: 'Bank / KYC Freeze',
    channel: 'Bank / KYC / Courier',
    text: 'URGENT: Your bank account KYC expires in 2 hours. Update PAN & Aadhaar immediately at bit-ly-kyc-verify-now.com or your account will be blocked.',
  },
  {
    id: 'courier-parcel-trap',
    label: 'Courier / Parcel Trap',
    channel: 'Bank / KYC / Courier',
    text: 'India Post / FedEx Alert: Your parcel #IN88492 is held at customs due to incomplete address. Click here and pay ₹49 redelivery fee within 1 hour.',
  },
  {
    id: 'safe-bank-alert',
    label: 'Safe Bank Alert',
    channel: 'Bank / KYC / Courier',
    text: 'Your HDFC Bank statement for card ending 4821 is generated. Minimum due ₹1,200 by 18 Dec. View inside the official mobile banking app. Never share OTP with anyone.',
  },
];
