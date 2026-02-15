import { ApiError } from "@/lib/errors/apiError"
import { ContractState } from "@/lib/campaign/types"

export function assertContractState(
  actual: ContractState,
  allowed: ContractState[]
) {
  if (!allowed.includes(actual)) {
    throw new ApiError(
      `Invalid contract state: ${actual}`,
      400
    )
  }
}
