function parseBudgetHead(budgetHead) {
  const parts = budgetHead.split("-");
  return {
    demand: parts[0],
    major: parts[1],
    subMajor: parts[2],
    minor: parts[3],
    segment: parts[4],
    ddo: parts[5],
    chargedOrVoted: parts[6] === "C" ? "Charged" : "Voted",
    object: parts[7],
    detail: parts[8]
  };
}
const BUDGET_DATA = [
  { srNo: "85", budgetHead: "006-2054-00-095-9999-2304-C-53-000", scheme: "(2304) Direction and administration", schemeNomenclature: "Token Provision", budgetEstimate: 5e5, budgetAllotment: 5e5, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 5e5, expenditure: 0, hoaLimit: 5e5, exempted: "Y", balanceBCO: 5e5, balanceDDO: 0 },
  { srNo: "86", budgetHead: "006-2054-00-095-9999-2304-V-11-001", scheme: "(2304) Direction and administration", schemeNomenclature: "Basic Pay", budgetEstimate: 249e6, budgetAllotment: 249e6, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 81086856, remainingBudget: 167913144, expenditure: 81086856, hoaLimit: 249e6, exempted: "Y", balanceBCO: 167913144, balanceDDO: 0 },
  { srNo: "87", budgetHead: "006-2054-00-095-9999-2304-V-11-003", scheme: "(2304) Direction and administration", schemeNomenclature: "Dearness Allowance", budgetEstimate: 15936e4, budgetAllotment: 15936e4, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 45749830, remainingBudget: 113610170, expenditure: 45749830, hoaLimit: 15936e4, exempted: "Y", balanceBCO: 113610170, balanceDDO: 0 },
  { srNo: "88", budgetHead: "006-2054-00-095-9999-2304-V-11-004", scheme: "(2304) Direction and administration", schemeNomenclature: "Transport Allowance", budgetEstimate: 2784e3, budgetAllotment: 2784e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 346689, remainingBudget: 2437311, expenditure: 346689, hoaLimit: 2784e3, exempted: "Y", balanceBCO: 2437311, balanceDDO: 0 },
  { srNo: "89", budgetHead: "006-2054-00-095-9999-2304-V-11-006", scheme: "(2304) Direction and administration", schemeNomenclature: "HRA", budgetEstimate: 22673e3, budgetAllotment: 22673e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 5041969, remainingBudget: 17631031, expenditure: 5041969, hoaLimit: 22673e3, exempted: "Y", balanceBCO: 17631031, balanceDDO: 0 },
  { srNo: "90", budgetHead: "006-2054-00-095-9999-2304-V-11-007", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 1e3, exempted: "Y", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "91", budgetHead: "006-2054-00-095-9999-2304-V-11-008", scheme: "(2304) Direction and administration", budgetEstimate: 4e4, budgetAllotment: 4e4, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 8750, remainingBudget: 31250, expenditure: 8750, hoaLimit: 4e4, exempted: "Y", balanceBCO: 31250, balanceDDO: 0 },
  { srNo: "92", budgetHead: "006-2054-00-095-9999-2304-V-11-009", scheme: "(2304) Direction and administration", budgetEstimate: 3e6, budgetAllotment: 3e6, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 963217, remainingBudget: 2036783, expenditure: 590785, hoaLimit: 3e6, exempted: "Y", balanceBCO: 2036783, balanceDDO: 372432 },
  { srNo: "93", budgetHead: "006-2054-00-095-9999-2304-V-11-011", scheme: "(2304) Direction and administration", budgetEstimate: 5e4, budgetAllotment: 5e4, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 4e3, remainingBudget: 46e3, expenditure: 4e3, hoaLimit: 5e4, exempted: "Y", balanceBCO: 46e3, balanceDDO: 0 },
  { srNo: "94", budgetHead: "006-2054-00-095-9999-2304-V-11-016", scheme: "(2304) Direction and administration", budgetEstimate: 5e4, budgetAllotment: 5e4, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 4e3, remainingBudget: 46e3, expenditure: 4e3, hoaLimit: 5e4, exempted: "Y", balanceBCO: 46e3, balanceDDO: 0 },
  { srNo: "95", budgetHead: "006-2054-00-095-9999-2304-V-11-018", scheme: "(2304) Direction and administration", budgetEstimate: 3e5, budgetAllotment: 3e5, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 3e5, expenditure: 0, hoaLimit: 3e5, exempted: "Y", balanceBCO: 3e5, balanceDDO: 0 },
  { srNo: "96", budgetHead: "006-2054-00-095-9999-2304-V-11-021", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 1e3, exempted: "Y", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "97", budgetHead: "006-2054-00-095-9999-2304-V-11-025", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 1e3, exempted: "Y", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "98", budgetHead: "006-2054-00-095-9999-2304-V-12-000", scheme: "(2304) Direction and administration", budgetEstimate: 11e4, budgetAllotment: 11e4, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 11e4, remainingBudget: 0, expenditure: 48556, hoaLimit: 11e4, exempted: "Y", balanceBCO: 0, balanceDDO: 61444 },
  { srNo: "99", budgetHead: "006-2054-00-095-9999-2304-V-12-001", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 1e3, exempted: "Y", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "100", budgetHead: "006-2054-00-095-9999-2304-V-12-003", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 1e3, exempted: "Y", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "101", budgetHead: "006-2054-00-095-9999-2304-V-12-006", scheme: "(2304) Direction and administration", budgetEstimate: 3e3, budgetAllotment: 3e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 3e3, expenditure: 0, hoaLimit: 3e3, exempted: "Y", balanceBCO: 3e3, balanceDDO: 0 },
  { srNo: "102", budgetHead: "006-2054-00-095-9999-2304-V-12-008", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 1e3, exempted: "Y", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "103", budgetHead: "006-2054-00-095-9999-2304-V-14-000", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 250, exempted: "N", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "104", budgetHead: "006-2054-00-095-9999-2304-V-16-001", scheme: "(2304) Direction and administration", budgetEstimate: 2355e3, budgetAllotment: 2355e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 1354063, remainingBudget: 1000937, expenditure: 1354063, hoaLimit: 2355e3, exempted: "Y", balanceBCO: 1000937, balanceDDO: 0 },
  { srNo: "105", budgetHead: "006-2054-00-095-9999-2304-V-16-003", scheme: "(2304) Direction and administration", budgetEstimate: 1507e3, budgetAllotment: 1507e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 691585, remainingBudget: 815415, expenditure: 691585, hoaLimit: 1507e3, exempted: "Y", balanceBCO: 815415, balanceDDO: 0 },
  { srNo: "106", budgetHead: "006-2054-00-095-9999-2304-V-16-006", scheme: "(2304) Direction and administration", budgetEstimate: 3e3, budgetAllotment: 3e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 3e3, expenditure: 0, hoaLimit: 3e3, exempted: "Y", balanceBCO: 3e3, balanceDDO: 0 },
  { srNo: "107", budgetHead: "006-2054-00-095-9999-2304-V-16-008", scheme: "(2304) Direction and administration", budgetEstimate: 15e4, budgetAllotment: 15e4, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 15e4, expenditure: 0, hoaLimit: 15e4, exempted: "Y", balanceBCO: 15e4, balanceDDO: 0 },
  { srNo: "108", budgetHead: "006-2054-00-095-9999-2304-V-16-009", scheme: "(2304) Direction and administration", budgetEstimate: 1e5, budgetAllotment: 1e5, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 1e5, remainingBudget: 0, expenditure: 21073, hoaLimit: 1e5, exempted: "Y", balanceBCO: 0, balanceDDO: 78927 },
  { srNo: "109", budgetHead: "006-2054-00-095-9999-2304-V-16-010", scheme: "(2304) Direction and administration", budgetEstimate: 165e3, budgetAllotment: 165e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 165e3, remainingBudget: 0, expenditure: 0, hoaLimit: 165e3, exempted: "Y", balanceBCO: 0, balanceDDO: 165e3 },
  { srNo: "110", budgetHead: "006-2054-00-095-9999-2304-V-16-018", scheme: "(2304) Direction and administration", budgetEstimate: 2e3, budgetAllotment: 2e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 2e3, remainingBudget: 0, expenditure: 0, hoaLimit: 2e3, exempted: "Y", balanceBCO: 0, balanceDDO: 2e3 },
  { srNo: "111", budgetHead: "006-2054-00-095-9999-2304-V-19-001", scheme: "(2304) Direction and administration", budgetEstimate: 598e3, budgetAllotment: 598e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 598e3, remainingBudget: 0, expenditure: 352e3, hoaLimit: 598e3, exempted: "Y", balanceBCO: 0, balanceDDO: 246e3 },
  { srNo: "112", budgetHead: "006-2054-00-095-9999-2304-V-19-003", scheme: "(2304) Direction and administration", budgetEstimate: 385e3, budgetAllotment: 385e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 385e3, remainingBudget: 0, expenditure: 183916, hoaLimit: 385e3, exempted: "Y", balanceBCO: 0, balanceDDO: 201084 },
  { srNo: "113", budgetHead: "006-2054-00-095-9999-2304-V-19-006", scheme: "(2304) Direction and administration", budgetEstimate: 69e3, budgetAllotment: 69e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 69e3, remainingBudget: 0, expenditure: 29530, hoaLimit: 69e3, exempted: "Y", balanceBCO: 0, balanceDDO: 39470 },
  { srNo: "114", budgetHead: "006-2054-00-095-9999-2304-V-19-008", scheme: "(2304) Direction and administration", budgetEstimate: 1e4, budgetAllotment: 1e4, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 1e4, remainingBudget: 0, expenditure: 3538, hoaLimit: 1e4, exempted: "Y", balanceBCO: 0, balanceDDO: 6462 },
  { srNo: "115", budgetHead: "006-2054-00-095-9999-2304-V-19-009", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 1e3, exempted: "Y", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "116", budgetHead: "006-2054-00-095-9999-2304-V-19-011", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 1e3, exempted: "Y", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "117", budgetHead: "006-2054-00-095-9999-2304-V-19-016", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 1e3, exempted: "Y", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "118", budgetHead: "006-2054-00-095-9999-2304-V-19-018", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 1e3, exempted: "Y", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "119", budgetHead: "006-2054-00-095-9999-2304-V-21-001", scheme: "(2304) Direction and administration", budgetEstimate: 144e4, budgetAllotment: 144e4, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 82724, remainingBudget: 1357276, expenditure: 82724, hoaLimit: 144e4, exempted: "Y", balanceBCO: 1357276, balanceDDO: 0 },
  { srNo: "120", budgetHead: "006-2054-00-095-9999-2304-V-21-002", scheme: "(2304) Direction and administration", budgetEstimate: 72e3, budgetAllotment: 72e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 8085, remainingBudget: 63915, expenditure: 8085, hoaLimit: 72e3, exempted: "Y", balanceBCO: 63915, balanceDDO: 0 },
  { srNo: "121", budgetHead: "006-2054-00-095-9999-2304-V-21-003", scheme: "(2304) Direction and administration", budgetEstimate: 2e3, budgetAllotment: 2e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 2e3, expenditure: 0, hoaLimit: 2e3, exempted: "Y", balanceBCO: 2e3, balanceDDO: 0 },
  { srNo: "122", budgetHead: "006-2054-00-095-9999-2304-V-22-001", scheme: "(2304) Direction and administration", budgetEstimate: 8e4, budgetAllotment: 8e4, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 4e4, remainingBudget: 4e4, expenditure: 4e4, hoaLimit: 8e4, exempted: "Y", balanceBCO: 4e4, balanceDDO: 0 },
  { srNo: "123", budgetHead: "006-2054-00-095-9999-2304-V-22-002", scheme: "(2304) Direction and administration", budgetEstimate: 7e5, budgetAllotment: 7e5, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 452603, remainingBudget: 247397, expenditure: 452603, hoaLimit: 7e5, exempted: "Y", balanceBCO: 247397, balanceDDO: 0 },
  { srNo: "124", budgetHead: "006-2054-00-095-9999-2304-V-22-003", scheme: "(2304) Direction and administration", budgetEstimate: 2e5, budgetAllotment: 2e5, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 2e5, expenditure: 0, hoaLimit: 944149, exempted: "N", balanceBCO: 2e5, balanceDDO: 0 },
  { srNo: "125", budgetHead: "006-2054-00-095-9999-2304-V-22-004", scheme: "(2304) Direction and administration", budgetEstimate: 1e5, budgetAllotment: 1e5, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 5e4, remainingBudget: 5e4, expenditure: 40236, hoaLimit: 1e5, exempted: "Y", balanceBCO: 5e4, balanceDDO: 9764 },
  { srNo: "126", budgetHead: "006-2054-00-095-9999-2304-V-22-005", scheme: "(2304) Direction and administration", budgetEstimate: 1e7, budgetAllotment: 1e7, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 5989057, remainingBudget: 4010943, expenditure: 5989057, hoaLimit: 1e7, exempted: "Y", balanceBCO: 4010943, balanceDDO: 0 },
  { srNo: "127", budgetHead: "006-2054-00-095-9999-2304-V-22-006", scheme: "(2304) Direction and administration", budgetEstimate: 96e3, budgetAllotment: 96e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 96e3, remainingBudget: 0, expenditure: 0, hoaLimit: 944149, exempted: "N", balanceBCO: 0, balanceDDO: 96e3 },
  { srNo: "128", budgetHead: "006-2054-00-095-9999-2304-V-22-007", scheme: "(2304) Direction and administration", budgetEstimate: 12e5, budgetAllotment: 12e5, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 5e5, remainingBudget: 7e5, expenditure: 13915, hoaLimit: 12e5, exempted: "Y", balanceBCO: 7e5, balanceDDO: 486085 },
  { srNo: "129", budgetHead: "006-2054-00-095-9999-2304-V-24-000", scheme: "(2304) Direction and administration", budgetEstimate: 4e4, budgetAllotment: 4e4, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 3449, remainingBudget: 36551, expenditure: 3449, hoaLimit: 1e4, exempted: "N", balanceBCO: 36551, balanceDDO: 0 },
  { srNo: "130", budgetHead: "006-2054-00-095-9999-2304-V-24-001", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 250, exempted: "N", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "131", budgetHead: "006-2054-00-095-9999-2304-V-24-002", scheme: "(2304) Direction and administration", budgetEstimate: 4e5, budgetAllotment: 4e5, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 4e5, expenditure: 0, hoaLimit: 1e5, exempted: "N", balanceBCO: 4e5, balanceDDO: 0 },
  { srNo: "132", budgetHead: "006-2054-00-095-9999-2304-V-24-003", scheme: "(2304) Direction and administration", budgetEstimate: 2e3, budgetAllotment: 2e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 2e3, expenditure: 0, hoaLimit: 500, exempted: "N", balanceBCO: 2e3, balanceDDO: 0 },
  { srNo: "133", budgetHead: "006-2054-00-095-9999-2304-V-24-004", scheme: "(2304) Direction and administration", budgetEstimate: 1e5, budgetAllotment: 1e5, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e5, expenditure: 0, hoaLimit: 25e3, exempted: "N", balanceBCO: 1e5, balanceDDO: 0 },
  { srNo: "134", budgetHead: "006-2054-00-095-9999-2304-V-24-005", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 250, exempted: "N", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "135", budgetHead: "006-2054-00-095-9999-2304-V-24-006", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 250, exempted: "N", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "136", budgetHead: "006-2054-00-095-9999-2304-V-24-009", scheme: "(2304) Direction and administration", budgetEstimate: 2e3, budgetAllotment: 2e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 2e3, expenditure: 0, hoaLimit: 500, exempted: "N", balanceBCO: 2e3, balanceDDO: 0 },
  { srNo: "137", budgetHead: "006-2054-00-095-9999-2304-V-24-010", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 250, exempted: "N", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "138", budgetHead: "006-2054-00-095-9999-2304-V-24-011", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 250, exempted: "N", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "139", budgetHead: "006-2054-00-095-9999-2304-V-24-012", scheme: "(2304) Direction and administration", budgetEstimate: 5e5, budgetAllotment: 5e5, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 5e5, expenditure: 0, hoaLimit: 125e3, exempted: "N", balanceBCO: 5e5, balanceDDO: 0 },
  { srNo: "140", budgetHead: "006-2054-00-095-9999-2304-V-27-001", scheme: "(2304) Direction and administration", budgetEstimate: 2e3, budgetAllotment: 2e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 2e3, expenditure: 0, hoaLimit: 500, exempted: "N", balanceBCO: 2e3, balanceDDO: 0 },
  { srNo: "141", budgetHead: "006-2054-00-095-9999-2304-V-27-002", scheme: "(2304) Direction and administration", budgetEstimate: 62e4, budgetAllotment: 62e4, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 62e4, expenditure: 0, hoaLimit: 155e3, exempted: "N", balanceBCO: 62e4, balanceDDO: 0 },
  { srNo: "142", budgetHead: "006-2054-00-095-9999-2304-V-27-003", scheme: "(2304) Direction and administration", budgetEstimate: 2e5, budgetAllotment: 2e5, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 2e5, expenditure: 0, hoaLimit: 5e4, exempted: "N", balanceBCO: 2e5, balanceDDO: 0 },
  { srNo: "143", budgetHead: "006-2054-00-095-9999-2304-V-28-001", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 250, exempted: "N", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "144", budgetHead: "006-2054-00-095-9999-2304-V-28-002", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 250, exempted: "N", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "145", budgetHead: "006-2054-00-095-9999-2304-V-28-003", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 250, exempted: "N", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "146", budgetHead: "006-2054-00-095-9999-2304-V-29-001", scheme: "(2304) Direction and administration", budgetEstimate: 14e5, budgetAllotment: 14e5, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 204523, remainingBudget: 1195477, expenditure: 204523, hoaLimit: 14e5, exempted: "Y", balanceBCO: 1195477, balanceDDO: 0 },
  { srNo: "147", budgetHead: "006-2054-00-095-9999-2304-V-29-002", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 1e3, exempted: "Y", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "148", budgetHead: "006-2054-00-095-9999-2304-V-29-003", scheme: "(2304) Direction and administration", budgetEstimate: 1e3, budgetAllotment: 1e3, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e3, expenditure: 0, hoaLimit: 1e3, exempted: "Y", balanceBCO: 1e3, balanceDDO: 0 },
  { srNo: "149", budgetHead: "006-2054-00-095-9999-2304-V-30-001", scheme: "(2304) Direction and administration", budgetEstimate: 1e4, budgetAllotment: 1e4, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e4, expenditure: 0, hoaLimit: 2500, exempted: "N", balanceBCO: 1e4, balanceDDO: 0 },
  { srNo: "150", budgetHead: "006-2054-00-095-9999-2304-V-30-002", scheme: "(2304) Direction and administration", budgetEstimate: 1e4, budgetAllotment: 1e4, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 0, remainingBudget: 1e4, expenditure: 0, hoaLimit: 2500, exempted: "N", balanceBCO: 1e4, balanceDDO: 0 },
  // Scheme: (2305) Treasury Management
  { srNo: "151", budgetHead: "006-2054-00-095-9999-2305-V-11-001", scheme: "(2305) Treasury Management", schemeNomenclature: "Basic Pay", budgetEstimate: 185e6, budgetAllotment: 185e6, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 602e5, remainingBudget: 1248e5, expenditure: 602e5, hoaLimit: 185e6, exempted: "Y", balanceBCO: 1248e5, balanceDDO: 0 },
  { srNo: "152", budgetHead: "006-2054-00-095-9999-2305-V-11-003", scheme: "(2305) Treasury Management", schemeNomenclature: "Dearness Allowance", budgetEstimate: 12e7, budgetAllotment: 12e7, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 345e5, remainingBudget: 855e5, expenditure: 345e5, hoaLimit: 12e7, exempted: "Y", balanceBCO: 855e5, balanceDDO: 0 },
  { srNo: "153", budgetHead: "006-2054-00-095-9999-2305-V-11-004", scheme: "(2305) Treasury Management", schemeNomenclature: "Transport Allowance", budgetEstimate: 18e5, budgetAllotment: 18e5, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 245e3, remainingBudget: 1555e3, expenditure: 245e3, hoaLimit: 18e5, exempted: "Y", balanceBCO: 1555e3, balanceDDO: 0 },
  { srNo: "154", budgetHead: "006-2054-00-095-9999-2305-V-11-006", scheme: "(2305) Treasury Management", schemeNomenclature: "HRA", budgetEstimate: 15e6, budgetAllotment: 15e6, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 38e5, remainingBudget: 112e5, expenditure: 38e5, hoaLimit: 15e6, exempted: "Y", balanceBCO: 112e5, balanceDDO: 0 },
  { srNo: "155", budgetHead: "006-2054-00-095-9999-2305-V-22-001", scheme: "(2305) Treasury Management", schemeNomenclature: "Office Equipment", budgetEstimate: 5e5, budgetAllotment: 5e5, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 2e5, remainingBudget: 3e5, expenditure: 2e5, hoaLimit: 5e5, exempted: "Y", balanceBCO: 3e5, balanceDDO: 0 },
  // Scheme: (2306) Stamps and Registration
  { srNo: "156", budgetHead: "006-2054-00-095-9999-2306-V-11-001", scheme: "(2306) Stamps and Registration", schemeNomenclature: "Basic Pay", budgetEstimate: 95e6, budgetAllotment: 95e6, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 312e5, remainingBudget: 638e5, expenditure: 312e5, hoaLimit: 95e6, exempted: "Y", balanceBCO: 638e5, balanceDDO: 0 },
  { srNo: "157", budgetHead: "006-2054-00-095-9999-2306-V-11-003", scheme: "(2306) Stamps and Registration", schemeNomenclature: "Dearness Allowance", budgetEstimate: 62e6, budgetAllotment: 62e6, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 185e5, remainingBudget: 435e5, expenditure: 185e5, hoaLimit: 62e6, exempted: "Y", balanceBCO: 435e5, balanceDDO: 0 },
  { srNo: "158", budgetHead: "006-2054-00-095-9999-2306-V-11-006", scheme: "(2306) Stamps and Registration", schemeNomenclature: "HRA", budgetEstimate: 85e5, budgetAllotment: 85e5, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 21e5, remainingBudget: 64e5, expenditure: 21e5, hoaLimit: 85e5, exempted: "Y", balanceBCO: 64e5, balanceDDO: 0 },
  { srNo: "159", budgetHead: "006-2054-00-095-9999-2306-V-16-001", scheme: "(2306) Stamps and Registration", schemeNomenclature: "Training", budgetEstimate: 12e5, budgetAllotment: 12e5, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 45e4, remainingBudget: 75e4, expenditure: 45e4, hoaLimit: 12e5, exempted: "Y", balanceBCO: 75e4, balanceDDO: 0 },
  // Scheme: (2307) Public Debt Management
  { srNo: "160", budgetHead: "006-2054-00-095-9999-2307-V-11-001", scheme: "(2307) Public Debt Management", schemeNomenclature: "Basic Pay", budgetEstimate: 45e6, budgetAllotment: 45e6, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 148e5, remainingBudget: 302e5, expenditure: 148e5, hoaLimit: 45e6, exempted: "Y", balanceBCO: 302e5, balanceDDO: 0 },
  { srNo: "161", budgetHead: "006-2054-00-095-9999-2307-V-11-003", scheme: "(2307) Public Debt Management", schemeNomenclature: "Dearness Allowance", budgetEstimate: 29e6, budgetAllotment: 29e6, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 87e5, remainingBudget: 203e5, expenditure: 87e5, hoaLimit: 29e6, exempted: "Y", balanceBCO: 203e5, balanceDDO: 0 },
  { srNo: "162", budgetHead: "006-2054-00-095-9999-2307-V-22-005", scheme: "(2307) Public Debt Management", schemeNomenclature: "IT Equipment", budgetEstimate: 35e5, budgetAllotment: 35e5, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 12e5, remainingBudget: 23e5, expenditure: 12e5, hoaLimit: 35e5, exempted: "Y", balanceBCO: 23e5, balanceDDO: 0 },
  // Scheme: (2308) Pension and Retirement Benefits
  { srNo: "163", budgetHead: "006-2054-00-095-9999-2308-V-11-001", scheme: "(2308) Pension and Retirement Benefits", schemeNomenclature: "Basic Pay", budgetEstimate: 32e7, budgetAllotment: 32e7, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 105e6, remainingBudget: 215e6, expenditure: 105e6, hoaLimit: 32e7, exempted: "Y", balanceBCO: 215e6, balanceDDO: 0 },
  { srNo: "164", budgetHead: "006-2054-00-095-9999-2308-V-11-003", scheme: "(2308) Pension and Retirement Benefits", schemeNomenclature: "Dearness Allowance", budgetEstimate: 21e7, budgetAllotment: 21e7, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 62e6, remainingBudget: 148e6, expenditure: 62e6, hoaLimit: 21e7, exempted: "Y", balanceBCO: 148e6, balanceDDO: 0 },
  { srNo: "165", budgetHead: "006-2054-00-095-9999-2308-V-11-006", scheme: "(2308) Pension and Retirement Benefits", schemeNomenclature: "HRA", budgetEstimate: 28e6, budgetAllotment: 28e6, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 72e5, remainingBudget: 208e5, expenditure: 72e5, hoaLimit: 28e6, exempted: "Y", balanceBCO: 208e5, balanceDDO: 0 },
  // Scheme: (2309) District Administration
  { srNo: "166", budgetHead: "006-2054-00-095-9999-2309-V-11-001", scheme: "(2309) District Administration", schemeNomenclature: "Basic Pay", budgetEstimate: 175e6, budgetAllotment: 175e6, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 58e6, remainingBudget: 117e6, expenditure: 58e6, hoaLimit: 175e6, exempted: "Y", balanceBCO: 117e6, balanceDDO: 0 },
  { srNo: "167", budgetHead: "006-2054-00-095-9999-2309-V-11-003", scheme: "(2309) District Administration", schemeNomenclature: "Dearness Allowance", budgetEstimate: 114e6, budgetAllotment: 114e6, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 338e5, remainingBudget: 802e5, expenditure: 338e5, hoaLimit: 114e6, exempted: "Y", balanceBCO: 802e5, balanceDDO: 0 },
  { srNo: "168", budgetHead: "006-2054-00-095-9999-2309-V-16-001", scheme: "(2309) District Administration", schemeNomenclature: "Training", budgetEstimate: 25e5, budgetAllotment: 25e5, budgetReappropriation: 0, budgetSurrender: 0, budgetDistribution: 8e5, remainingBudget: 17e5, expenditure: 8e5, hoaLimit: 25e5, exempted: "Y", balanceBCO: 17e5, balanceDDO: 0 },
  // Generate many more schemes for realistic 100+ scenario
  ...generateBulkSchemeData()
];
function generateBulkSchemeData() {
  const schemeNames = {
    2310: "Rural Development Programme",
    2311: "Urban Housing Scheme",
    2312: "Water Supply and Sanitation",
    2313: "Primary Education Development",
    2314: "Secondary Education Enhancement",
    2315: "Higher Education Grants",
    2316: "Technical Education & Training",
    2317: "Medical & Public Health",
    2318: "Family Welfare Programme",
    2319: "Women & Child Development",
    2320: "Social Security & Welfare",
    2321: "SC/ST Development Fund",
    2322: "Minority Welfare Scheme",
    2323: "Backward Classes Welfare",
    2324: "Labour Welfare Fund",
    2325: "Employment Generation",
    2326: "Skill Development Mission",
    2327: "Agriculture Development",
    2328: "Animal Husbandry & Dairy",
    2329: "Fisheries Development",
    2330: "Forestry & Wildlife",
    2331: "Soil & Water Conservation",
    2332: "Irrigation & Flood Control",
    2333: "Power & Energy Development",
    2334: "Renewable Energy Programme",
    2335: "Industries & Commerce",
    2336: "Mining & Geology",
    2337: "Transport & Communication",
    2338: "Roads & Bridges Construction",
    2339: "National Highway Authority",
    2340: "Public Works Department",
    2341: "Tourism Development Fund",
    2342: "Culture & Heritage Preservation",
    2343: "Sports & Youth Affairs",
    2344: "Information Technology Services",
    2345: "Science & Technology Research",
    2346: "Biotechnology Research Fund",
    2347: "Space Research Programme",
    2348: "Atomic Energy Fund",
    2349: "Defence Production & Supplies",
    2350: "Police & Internal Security",
    2351: "Border Security & Management",
    2352: "Fire Services & Emergency",
    2353: "Disaster Management Fund",
    2354: "Civil Aviation Services",
    2355: "Shipping & Ports Authority",
    2356: "Telecommunications Infrastructure",
    2357: "Postal Services Development",
    2358: "Broadcasting & Media Fund",
    2359: "Press & Publications",
    2360: "Statistics & Planning",
    2361: "Census Operations Fund",
    2362: "Land Revenue & Settlement",
    2363: "Registration & Stamps Dept",
    2364: "Excise & Taxation",
    2365: "Commercial Tax Department",
    2366: "Customs & Central Excise",
    2367: "Income Tax Administration",
    2368: "Goods & Services Tax",
    2369: "Cooperation Department",
    2370: "Food & Civil Supplies",
    2371: "Consumer Affairs & Protection",
    2372: "Legal Affairs & Justice",
    2373: "Law Commission Fund",
    2374: "Parliamentary Affairs",
    2375: "Election Commission Fund",
    2376: "Audit & Accounts Services",
    2377: "Currency & Coinage",
    2378: "Reserve Fund Management",
    2379: "Public Accounts Committee",
    2380: "Finance Commission Grants",
    2381: "Inter-State Council",
    2382: "Tribal Area Development",
    2383: "Hill Area Development",
    2384: "Island Development Authority",
    2385: "North-Eastern Region Fund",
    2386: "Special Area Programme",
    2387: "Environmental Conservation",
    2388: "Climate Change Action Fund",
    2389: "Pollution Control Board",
    2390: "Wildlife Protection Fund",
    2391: "Housing for All Mission",
    2392: "Smart Cities Mission",
    2393: "Swachh Bharat Mission",
    2394: "Digital India Programme",
    2395: "Make in India Initiative",
    2396: "Start-up India Fund",
    2397: "Stand-up India Scheme",
    2398: "Pradhan Mantri Awas Yojana",
    2399: "National Rural Employment",
    2400: "Mid-Day Meal Scheme",
    2401: "Integrated Child Development",
    2402: "National Health Mission",
    2403: "Ayushman Bharat Scheme",
    2404: "PM Kisan Samman Nidhi"
  };
  const nomenclatures = ["Basic Pay", "Dearness Allowance", "HRA", "Transport Allowance", "Office Expenses", "Training", "Equipment"];
  const result = [];
  let srCounter = 169;
  for (let code = 2310; code <= 2404; code++) {
    const name = schemeNames[code] || `Scheme ${code}`;
    const lineCount = 1 + code % 3;
    for (let l = 0; l < lineCount; l++) {
      const be = Math.round((5e5 + Math.random() * 2e8) / 1e3) * 1e3;
      const dist = Math.round(be * (0.2 + Math.random() * 0.5));
      const exp = Math.round(dist * (0.4 + Math.random() * 0.6));
      result.push({
        srNo: String(srCounter++),
        budgetHead: `006-2054-00-095-9999-${code}-V-11-${String(l).padStart(3, "0")}`,
        scheme: `(${code}) ${name}`,
        schemeNomenclature: nomenclatures[l % nomenclatures.length],
        budgetEstimate: be,
        budgetAllotment: be,
        budgetReappropriation: 0,
        budgetSurrender: 0,
        budgetDistribution: dist,
        remainingBudget: be - dist,
        expenditure: exp,
        hoaLimit: be,
        exempted: l === 0 ? "Y" : "N",
        balanceBCO: be - dist,
        balanceDDO: dist > exp ? dist - exp : 0
      });
    }
  }
  return result;
}
export const MOCK_BUDGET_LINE_ITEMS = BUDGET_DATA.map((item, index) => {
  const parsed = parseBudgetHead(item.budgetHead);
  return {
    id: `BL${String(index + 1).padStart(3, "0")}`,
    srNo: String(index + 1),
    // Sequential numbering from 1
    demandNo: parsed.demand,
    majorHead: parsed.major,
    subMajorHead: parsed.subMajor,
    minorHead: parsed.minor,
    segmentHead: parsed.segment,
    scheme: item.scheme,
    schemeNomenclature: item.schemeNomenclature,
    chargedOrVoted: parsed.chargedOrVoted,
    objectHead: parsed.object,
    detailHead: parsed.detail,
    ddoCode: `DDO/${parsed.ddo}`,
    ddoName: `DDO ${parsed.ddo} - Direction and Administration`,
    ceilingLimit: item.hoaLimit,
    budgetHead: item.budgetHead,
    budgetEstimate: item.budgetEstimate,
    budgetAllotment: item.budgetAllotment,
    budgetReappropriation: item.budgetReappropriation,
    budgetSurrender: item.budgetSurrender,
    budgetDistribution: item.budgetDistribution,
    remainingBudget: item.remainingBudget,
    expenditure: item.expenditure,
    hoaExpenditureLimit: item.hoaLimit,
    exempted: item.exempted === "Y",
    balanceBudgetBCO: item.balanceBCO,
    balanceBudgetDDO: item.balanceDDO
  };
});
export const MOCK_HISTORICAL_DATA = BUDGET_DATA.map((item, index) => ({
  budgetLineItemId: `BL${String(index + 1).padStart(3, "0")}`,
  fy5: Math.round(item.budgetEstimate * 0.7),
  fy4: Math.round(item.budgetEstimate * 0.75),
  fy3: Math.round(item.budgetEstimate * 0.8),
  fy2: Math.round(item.budgetEstimate * 0.85),
  fy1: Math.round(item.budgetEstimate * 0.9),
  currentYearBE: item.budgetEstimate,
  actualTillDate: item.expenditure,
  projectedBalance: item.remainingBudget
}));
export const MOCK_USERS = [
  { id: "U001", name: "Rajesh Kumar", designation: "Assistant Director", role: "ddo_creator", department: "Administration", ddoCode: "DDO/2304" },
  { id: "U002", name: "Priya Sharma", designation: "Deputy Director", role: "ddo_verifier", department: "Administration", ddoCode: "DDO/2304" },
  { id: "U003", name: "Amit Verma", designation: "Director", role: "ddo_approver", department: "Administration", ddoCode: "DDO/2304" },
  { id: "U004", name: "Sunita Patel", designation: "Budget Officer", role: "bco_creator", department: "Finance" },
  { id: "U005", name: "Vikram Singh", designation: "Joint Director (Budget)", role: "bco_verifier", department: "Finance" },
  { id: "U006", name: "Kavita Malhotra", designation: "Director (Budget)", role: "bco_approver", department: "Finance" }
];
export const MOCK_ESTIMATIONS = [
  // Approved records
  {
    id: "EST001",
    budgetLineItemId: "BL001",
    reviseEstimateCY: 45e4,
    budgetEstimateNextYear: 52e4,
    forwardEstimateY2: 55e4,
    forwardEstimateY3: 58e4,
    percentageDeviation: 4,
    status: "approved",
    currentLevel: "bco_approver",
    creatorRemarks: "Standard allocation",
    verifierRemarks: "Verified",
    approverRemarks: "Approved",
    createdBy: "U001",
    createdAt: "2024-10-15T10:30:00Z",
    submittedAt: "2024-10-15T14:00:00Z",
    verifiedAt: "2024-10-16T11:00:00Z",
    approvedAt: "2024-10-17T09:00:00Z",
    exceedsCeiling: false
  },
  // Under Verification (DDO Verifier)
  {
    id: "EST002",
    budgetLineItemId: "BL002",
    reviseEstimateCY: 24e7,
    budgetEstimateNextYear: 255e6,
    forwardEstimateY2: 27e7,
    percentageDeviation: 2.4,
    status: "under_verification",
    currentLevel: "ddo_verifier",
    creatorRemarks: "Increased salary requirements",
    createdBy: "U001",
    createdAt: "2024-11-01T09:00:00Z",
    submittedAt: "2024-11-01T16:30:00Z",
    exceedsCeiling: false
  },
  // Draft (DDO Creator)
  {
    id: "EST003",
    budgetLineItemId: "BL003",
    reviseEstimateCY: 155e6,
    budgetEstimateNextYear: 165e6,
    forwardEstimateY2: 175e6,
    percentageDeviation: 3.5,
    status: "draft",
    currentLevel: "ddo_creator",
    creatorRemarks: "",
    createdBy: "U001",
    createdAt: "2024-11-20T14:00:00Z",
    exceedsCeiling: false
  },
  // Under Approval (DDO Approver) - NEW RECORDS
  {
    id: "EST004",
    budgetLineItemId: "BL004",
    reviseEstimateCY: 27e5,
    budgetEstimateNextYear: 29e5,
    forwardEstimateY2: 31e5,
    forwardEstimateY3: 33e5,
    percentageDeviation: 4.2,
    status: "under_approval",
    currentLevel: "ddo_approver",
    creatorRemarks: "Additional allocation for new telephone connections",
    verifierRemarks: "Calculations verified. Documents complete.",
    createdBy: "U001",
    createdAt: "2024-11-25T09:00:00Z",
    submittedAt: "2024-11-25T15:00:00Z",
    verifiedAt: "2024-11-26T10:00:00Z",
    exceedsCeiling: false
  },
  {
    id: "EST005",
    budgetLineItemId: "BL005",
    reviseEstimateCY: 22e6,
    budgetEstimateNextYear: 24e6,
    forwardEstimateY2: 26e6,
    forwardEstimateY3: 28e6,
    percentageDeviation: 5.8,
    status: "under_approval",
    currentLevel: "ddo_approver",
    creatorRemarks: "Salary revision impact - increased staffing requirement",
    verifierRemarks: "Verified against HR records and pay commission recommendations.",
    createdBy: "U001",
    createdAt: "2024-11-28T10:30:00Z",
    submittedAt: "2024-11-28T16:00:00Z",
    verifiedAt: "2024-11-29T11:30:00Z",
    exceedsCeiling: false
  },
  {
    id: "EST006",
    budgetLineItemId: "BL008",
    reviseEstimateCY: 28e5,
    budgetEstimateNextYear: 32e5,
    forwardEstimateY2: 35e5,
    percentageDeviation: 6.7,
    status: "under_approval",
    currentLevel: "ddo_approver",
    creatorRemarks: "Office renovation and travel expenses for new projects",
    verifierRemarks: "Detailed breakup verified. Supporting documents attached.",
    createdBy: "U001",
    createdAt: "2024-12-01T08:00:00Z",
    submittedAt: "2024-12-01T14:00:00Z",
    verifiedAt: "2024-12-02T09:00:00Z",
    exceedsCeiling: true,
    exceedJustification: "Ceiling exceeded due to new project requirements approved by department head"
  },
  {
    id: "EST007",
    budgetLineItemId: "BL010",
    reviseEstimateCY: 45e3,
    budgetEstimateNextYear: 52e3,
    forwardEstimateY2: 55e3,
    percentageDeviation: 4,
    status: "under_approval",
    currentLevel: "ddo_approver",
    creatorRemarks: "Minor increase for inflation adjustment",
    verifierRemarks: "Verified. Within normal inflation range.",
    createdBy: "U001",
    createdAt: "2024-12-05T11:00:00Z",
    submittedAt: "2024-12-05T17:00:00Z",
    verifiedAt: "2024-12-06T10:00:00Z",
    exceedsCeiling: false
  }
];
export function getBudgetLineItemById(id) {
  return MOCK_BUDGET_LINE_ITEMS.find((item) => item.id === id);
}
export function getHistoricalDataByBudgetLineId(budgetLineItemId) {
  return MOCK_HISTORICAL_DATA.find((data) => data.budgetLineItemId === budgetLineItemId);
}
export function getEstimationsByRole(role) {
  return MOCK_ESTIMATIONS.filter((est) => {
    if (role.startsWith("ddo")) return est.currentLevel.startsWith("ddo");
    if (role.startsWith("bco")) return est.currentLevel.startsWith("bco");
    return false;
  });
}
export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
}
export function getUniqueSchemesFromBudgetLines() {
  const schemeMap = /* @__PURE__ */ new Map();
  MOCK_BUDGET_LINE_ITEMS.forEach((item) => {
    const match = item.scheme.match(/\((\d+)\)/);
    const code = match ? match[1] : "UNKNOWN";
    if (!schemeMap.has(code)) {
      schemeMap.set(code, { code, name: item.scheme, count: 0 });
    }
    schemeMap.get(code).count++;
  });
  return Array.from(schemeMap.values()).map((s) => ({ code: s.code, name: s.name, budgetLineCount: s.count }));
}
export function calculateTotalExpected(actual, projected) {
  return actual + projected;
}
export function calculatePercentageDeviation(be, re) {
  if (re === 0) return 0;
  return (be - re) / re * 100;
}
export const MOCK_AUDIT_TRAIL = [
  // Budget Line BL001 - Full workflow with detailed changes
  {
    id: "audit-001-1",
    budgetLineItemId: "BL001",
    timestamp: "2024-12-01T09:30:00Z",
    action: "created",
    performedBy: { userId: "U001", name: "Rajesh Kumar", role: "ddo_creator", designation: "Assistant Director" },
    level: "DDO",
    changes: [
      { field: "reviseEstimateCY", fieldLabel: "Proposed RE", oldValue: null, newValue: 45e4 },
      { field: "budgetEstimateNextYear", fieldLabel: "Next Year BE", oldValue: null, newValue: 5e5 },
      { field: "forwardEstimateY2", fieldLabel: "Forward Est (Y+2)", oldValue: null, newValue: 52e4 }
    ],
    remarks: "Initial estimation created based on previous year expenditure patterns"
  },
  {
    id: "audit-001-2",
    budgetLineItemId: "BL001",
    timestamp: "2024-12-02T10:15:00Z",
    action: "submitted",
    performedBy: { userId: "U001", name: "Rajesh Kumar", role: "ddo_creator", designation: "Assistant Director" },
    level: "DDO",
    remarks: "Submitted for verification by DDO Verifier"
  },
  {
    id: "audit-001-3",
    budgetLineItemId: "BL001",
    timestamp: "2024-12-03T14:20:00Z",
    action: "modified",
    performedBy: { userId: "U002", name: "Priya Sharma", role: "ddo_verifier", designation: "Deputy Director" },
    level: "DDO",
    changes: [
      { field: "budgetEstimateNextYear", fieldLabel: "Next Year BE", oldValue: 5e5, newValue: 52e4 },
      { field: "forwardEstimateY2", fieldLabel: "Forward Est (Y+2)", oldValue: 52e4, newValue: 55e4 },
      { field: "forwardEstimateY3", fieldLabel: "Forward Est (Y+3)", oldValue: 0, newValue: 58e4 }
    ],
    remarks: "Adjusted estimates based on projected inflation rate of 4% per annum"
  },
  {
    id: "audit-001-4",
    budgetLineItemId: "BL001",
    timestamp: "2024-12-03T15:00:00Z",
    action: "verified",
    performedBy: { userId: "U002", name: "Priya Sharma", role: "ddo_verifier", designation: "Deputy Director" },
    level: "DDO",
    remarks: "Verified and forwarded to DDO Approver for final approval"
  },
  {
    id: "audit-001-5",
    budgetLineItemId: "BL001",
    timestamp: "2024-12-05T11:30:00Z",
    action: "approved",
    performedBy: { userId: "U003", name: "Amit Verma", role: "ddo_approver", designation: "Director" },
    level: "DDO",
    remarks: "Approved at DDO level. Forwarded to BCO for consolidation."
  },
  {
    id: "audit-001-6",
    budgetLineItemId: "BL001",
    timestamp: "2024-12-07T09:00:00Z",
    action: "modified",
    performedBy: { userId: "U004", name: "Sunita Patel", role: "bco_creator", designation: "Budget Officer" },
    level: "BCO",
    changes: [
      { field: "budgetEstimateNextYear", fieldLabel: "Next Year BE", oldValue: 52e4, newValue: 515e3 }
    ],
    remarks: "Aligned with departmental ceiling limits as per BCO guidelines"
  },
  {
    id: "audit-001-7",
    budgetLineItemId: "BL001",
    timestamp: "2024-12-08T14:45:00Z",
    action: "verified",
    performedBy: { userId: "U005", name: "Vikram Singh", role: "bco_verifier", designation: "Senior Budget Officer" },
    level: "BCO",
    remarks: "Verified at BCO level. Ready for BCO Approver review."
  },
  {
    id: "audit-001-8",
    budgetLineItemId: "BL001",
    timestamp: "2024-12-09T16:00:00Z",
    action: "approved",
    performedBy: { userId: "U006", name: "Meera Joshi", role: "bco_approver", designation: "Chief Budget Controller" },
    level: "BCO",
    remarks: "Final approval at BCO level. Budget line ready for consolidation."
  },
  // Budget Line BL002 - Returned workflow with corrections
  {
    id: "audit-002-1",
    budgetLineItemId: "BL002",
    timestamp: "2024-12-01T10:00:00Z",
    action: "created",
    performedBy: { userId: "U001", name: "Rajesh Kumar", role: "ddo_creator", designation: "Assistant Director" },
    level: "DDO",
    changes: [
      { field: "reviseEstimateCY", fieldLabel: "Proposed RE", oldValue: null, newValue: 24e7 },
      { field: "budgetEstimateNextYear", fieldLabel: "Next Year BE", oldValue: null, newValue: 27e7 }
    ],
    remarks: "Created estimation for salaries head with 12% increase"
  },
  {
    id: "audit-002-2",
    budgetLineItemId: "BL002",
    timestamp: "2024-12-02T11:00:00Z",
    action: "submitted",
    performedBy: { userId: "U001", name: "Rajesh Kumar", role: "ddo_creator", designation: "Assistant Director" },
    level: "DDO",
    remarks: "Submitted for verification"
  },
  {
    id: "audit-002-3",
    budgetLineItemId: "BL002",
    timestamp: "2024-12-03T16:30:00Z",
    action: "returned",
    performedBy: { userId: "U002", name: "Priya Sharma", role: "ddo_verifier", designation: "Deputy Director" },
    level: "DDO",
    remarks: "RETURNED: Proposed 12% increase exceeds ceiling limit. Please provide detailed justification or revise estimates within 8% ceiling."
  },
  {
    id: "audit-002-4",
    budgetLineItemId: "BL002",
    timestamp: "2024-12-04T09:30:00Z",
    action: "modified",
    performedBy: { userId: "U001", name: "Rajesh Kumar", role: "ddo_creator", designation: "Assistant Director" },
    level: "DDO",
    changes: [
      { field: "budgetEstimateNextYear", fieldLabel: "Next Year BE", oldValue: 27e7, newValue: 255e6 },
      { field: "creatorRemarks", fieldLabel: "Justification", oldValue: "", newValue: "Revised to 6% increase. Additional requirement of 2 new posts as per approved sanction order dated 15/11/2024." }
    ],
    remarks: "Revised estimates as per verifier feedback with proper justification"
  },
  {
    id: "audit-002-5",
    budgetLineItemId: "BL002",
    timestamp: "2024-12-04T10:00:00Z",
    action: "submitted",
    performedBy: { userId: "U001", name: "Rajesh Kumar", role: "ddo_creator", designation: "Assistant Director" },
    level: "DDO",
    remarks: "Re-submitted after revising estimates within ceiling limits"
  },
  {
    id: "audit-002-6",
    budgetLineItemId: "BL002",
    timestamp: "2024-12-05T11:00:00Z",
    action: "verified",
    performedBy: { userId: "U002", name: "Priya Sharma", role: "ddo_verifier", designation: "Deputy Director" },
    level: "DDO",
    remarks: "Justification accepted. Verified and forwarded to approver."
  },
  // Budget Line BL003 - Simple workflow
  {
    id: "audit-003-1",
    budgetLineItemId: "BL003",
    timestamp: "2024-12-02T09:00:00Z",
    action: "created",
    performedBy: { userId: "U001", name: "Rajesh Kumar", role: "ddo_creator", designation: "Assistant Director" },
    level: "DDO",
    changes: [
      { field: "reviseEstimateCY", fieldLabel: "Proposed RE", oldValue: null, newValue: 15936e4 },
      { field: "budgetEstimateNextYear", fieldLabel: "Next Year BE", oldValue: null, newValue: 165e6 }
    ],
    remarks: "Allowances head - based on current sanctioned strength"
  },
  {
    id: "audit-003-2",
    budgetLineItemId: "BL003",
    timestamp: "2024-12-03T10:30:00Z",
    action: "submitted",
    performedBy: { userId: "U001", name: "Rajesh Kumar", role: "ddo_creator", designation: "Assistant Director" },
    level: "DDO"
  },
  // Budget Line BL004 - Under review
  {
    id: "audit-004-1",
    budgetLineItemId: "BL004",
    timestamp: "2024-12-03T11:00:00Z",
    action: "created",
    performedBy: { userId: "U001", name: "Rajesh Kumar", role: "ddo_creator", designation: "Assistant Director" },
    level: "DDO",
    changes: [
      { field: "reviseEstimateCY", fieldLabel: "Proposed RE", oldValue: null, newValue: 2784e3 },
      { field: "budgetEstimateNextYear", fieldLabel: "Next Year BE", oldValue: null, newValue: 29e5 }
    ]
  }
];
for (let i = 5; i <= 66; i++) {
  const blId = `BL${String(i).padStart(3, "0")}`;
  const baseDate = new Date(2024, 11, 1 + i % 10);
  MOCK_AUDIT_TRAIL.push({
    id: `audit-${blId}-1`,
    budgetLineItemId: blId,
    timestamp: baseDate.toISOString(),
    action: "created",
    performedBy: { userId: "U001", name: "Rajesh Kumar", role: "ddo_creator", designation: "Assistant Director" },
    level: "DDO",
    changes: [
      { field: "reviseEstimateCY", fieldLabel: "Proposed RE", oldValue: null, newValue: Math.floor(Math.random() * 1e7) + 1e5 },
      { field: "budgetEstimateNextYear", fieldLabel: "Next Year BE", oldValue: null, newValue: Math.floor(Math.random() * 1e7) + 1e5 }
    ],
    remarks: "Initial budget estimation created"
  });
  if (i % 3 === 0) {
    const submitDate = new Date(baseDate);
    submitDate.setDate(submitDate.getDate() + 1);
    MOCK_AUDIT_TRAIL.push({
      id: `audit-${blId}-2`,
      budgetLineItemId: blId,
      timestamp: submitDate.toISOString(),
      action: "submitted",
      performedBy: { userId: "U001", name: "Rajesh Kumar", role: "ddo_creator", designation: "Assistant Director" },
      level: "DDO",
      remarks: "Submitted for verification"
    });
  }
}
export function getAuditTrailByBudgetLineId(budgetLineItemId) {
  return MOCK_AUDIT_TRAIL.filter((entry) => entry.budgetLineItemId === budgetLineItemId);
}
const DDO_LIST = [
  { code: "DDO/2304/001", name: "District Treasury Officer, Bhopal" },
  { code: "DDO/2304/002", name: "Sub Treasury Officer, Hoshangabad" },
  { code: "DDO/2304/003", name: "District Treasury Officer, Indore" },
  { code: "DDO/2304/004", name: "Sub Treasury Officer, Dewas" },
  { code: "DDO/2304/005", name: "District Treasury Officer, Jabalpur" }
];
export const MOCK_DDO_SUBMISSIONS = [];
MOCK_BUDGET_LINE_ITEMS.slice(0, 20).forEach((budgetLine, lineIdx) => {
  const numDDOs = 3 + lineIdx % 3;
  for (let ddoIdx = 0; ddoIdx < numDDOs; ddoIdx++) {
    const ddo = DDO_LIST[ddoIdx % DDO_LIST.length];
    const submissionId = `DDO_SUB_${budgetLine.id}_${ddo.code.replace(/\//g, "_")}`;
    let submissionStatus = "submitted";
    let acceptedByBCO = false;
    let submissionSource = "ddo";
    if (ddoIdx === 0) {
      submissionStatus = "submitted";
    } else if (ddoIdx === 1) {
      submissionStatus = "accepted";
      acceptedByBCO = true;
    } else if (ddoIdx === 2 && lineIdx % 4 === 0) {
      submissionStatus = "system_generated";
      submissionSource = "system";
    } else if (ddoIdx === 3) {
      submissionStatus = "submitted";
    } else {
      submissionStatus = "submitted";
    }
    const baseAmount = budgetLine.budgetEstimate || 1e6;
    const variation = 0.8 + Math.random() * 0.4;
    MOCK_DDO_SUBMISSIONS.push({
      id: submissionId,
      ddoCode: ddo.code,
      ddoName: ddo.name,
      budgetLineItemId: budgetLine.id,
      schemeCode: budgetLine.scheme.match(/\((\d+)\)/)?.[1] || "2304",
      schemeName: budgetLine.schemeNomenclature || budgetLine.scheme,
      reviseEstimateCY: Math.round(baseAmount * variation * 0.9),
      budgetEstimateNextYear: Math.round(baseAmount * variation),
      forwardEstimateY2: Math.round(baseAmount * variation * 1.05),
      forwardEstimateY3: Math.round(baseAmount * variation * 1.1),
      hasBreakup: ["11", "22", "27"].includes(budgetLine.objectHead),
      submissionStatus,
      submissionSource,
      acceptedByBCO,
      acceptedAt: acceptedByBCO ? (/* @__PURE__ */ new Date()).toISOString() : void 0,
      isFrozen: acceptedByBCO,
      submittedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1e3).toISOString(),
      createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1e3).toISOString()
    });
  }
});
export function getDDOSubmissionsByBudgetLine(budgetLineItemId) {
  return MOCK_DDO_SUBMISSIONS.filter((sub) => sub.budgetLineItemId === budgetLineItemId);
}
export function getAllDDOSubmissions() {
  return MOCK_DDO_SUBMISSIONS;
}
export function getSchemeViews() {
  const schemeMap = /* @__PURE__ */ new Map();
  MOCK_BUDGET_LINE_ITEMS.forEach((budgetLine) => {
    const schemeCode = budgetLine.scheme.match(/\((\d+)\)/)?.[1] || "UNKNOWN";
    const schemeName = budgetLine.scheme;
    if (!schemeMap.has(schemeCode)) {
      schemeMap.set(schemeCode, {
        schemeCode,
        schemeName,
        budgetLines: [],
        ddoSubmissions: [],
        totalDDOs: DDO_LIST.length,
        submittedCount: 0,
        acceptedCount: 0,
        pendingCount: 0,
        consolidationStatus: "draft",
        requiresOutcomeMapping: schemeCode === "2304",
        requiresGeographyMapping: schemeCode === "2304"
      });
    }
    const schemeView = schemeMap.get(schemeCode);
    schemeView.budgetLines.push(budgetLine);
  });
  schemeMap.forEach((schemeView) => {
    schemeView.budgetLines.forEach((bl) => {
      const submissions = getDDOSubmissionsByBudgetLine(bl.id);
      schemeView.ddoSubmissions.push(...submissions);
    });
    schemeView.submittedCount = schemeView.ddoSubmissions.filter((s) => s.submissionStatus === "submitted").length;
    schemeView.acceptedCount = schemeView.ddoSubmissions.filter((s) => s.acceptedByBCO).length;
    schemeView.pendingCount = schemeView.ddoSubmissions.filter(
      (s) => s.submissionStatus === "system_generated" || !s.acceptedByBCO
    ).length;
    if (schemeView.acceptedCount > 0) {
      schemeView.consolidationStatus = "in_progress";
    }
  });
  return Array.from(schemeMap.values());
}
export function getDDOList() {
  return DDO_LIST;
}
