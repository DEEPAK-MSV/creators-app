export type Status =
  | 'pending'
  | 'accepted'
  | 'declined'
  | 'cancelled'
  | 'completed'
  | 'expired';
export type Decline = { reason: string; message: string; sendLink: boolean };
export type Booking = {
  id: number;
  name: string;
  handle: string;
  kind: 'Voice' | 'Video';
  group: 'Fans' | 'Brands';
  startsAt: number;
  requestedAt: number;
  duration: number;
  amount: number;
  status: Status;
  message: string;
  photo?: string;
  decline?: Decline;
};
