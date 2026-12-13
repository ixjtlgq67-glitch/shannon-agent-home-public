/**
 * `proposals` is keyed by (user_id, proposal_id). A model often repeats the same
 * proposal_id on the next run, and two roles in one run often emit the same id.
 * Stored ids are the run id plus the model id. A numeric suffix separates repeats
 * inside that run. Rows already in the table are not rewritten.
 */
export function storageProposalId(runId: string, modelProposalId: string, taken: ReadonlySet<string>): string {
  const base = `${runId}_${modelProposalId}`;
  if (!taken.has(base)) return base;
  let suffix = 2;
  while (taken.has(`${base}_${suffix}`)) suffix += 1;
  return `${base}_${suffix}`;
}

export function assignStorageProposalIds<T extends { proposal_id: string }>(
  runId: string,
  proposals: readonly T[],
  taken: Set<string>,
): T[] {
  return proposals.map((proposal) => {
    const proposal_id = storageProposalId(runId, proposal.proposal_id, taken);
    taken.add(proposal_id);
    return { ...proposal, proposal_id };
  });
}
