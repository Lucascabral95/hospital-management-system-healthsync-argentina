export type IntermentsStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED";

export interface FilterTypesInterments {
  label: string,
  status: IntermentsStatus,
}
