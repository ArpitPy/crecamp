export type CampaignType = "VIDEO" | "AFFILIATE"

export type CampaignStatus =
  | "DRAFT"
  | "ACTIVE"
  | "PAUSED"
  | "COMPLETED"

export type ContractState =
  | "APPROVED_UNFUNDED"
  | "ACTIVE_FUNDED"
  | "SUBMITTED"
  | "ACCEPTED"
  | "REJECTED"
  | "PAYMENT_COMPLETED"
  | "DISPUTE_OPENED"
  | "CANCELLED_BY_ADVERTISER"
