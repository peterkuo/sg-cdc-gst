# LAW-SPEC: Singapore GST Voucher (Cash) & CDC Vouchers 2026 (`sg-cdc-gst`)

## 1. Metadata & Effective Window
- **App Slug**: `sg-cdc-gst`
- **Jurisdiction**: Singapore (SG — Ministry of Finance / MOF & CDC)
- **Statute / Scheme**: Permanent GST Voucher – Cash (2026: S$850 / S$450 tiers; AI <= S$39,000; AV <= S$21,000 / S$31,000) & CDC Vouchers 2026 (S$800 per Singaporean Household)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: SGD (S$); exact statutory whole-dollar payout tiers.
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Ministry of Finance Singapore (GovBenefits) | GST Voucher (GSTV) — Cash Eligibility & Payout Tiers (AI <= S$39,000; AV <= S$21,000 / S$31,000) | https://www.govbenefits.gov.sg/about-us/gst-voucher/ |
| S2 | Community Development Councils (CDC / Gov.sg) | CDC Vouchers Scheme 2026 (S$800 per Singaporean Household) | https://vouchers.cdc.gov.sg/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `isSingaporeCitizen` | boolean | `true` \| `false` | `true` | Must be a Singapore Citizen residing in Singapore. |
| `age` | integer | `0..120` | `30` | Must be aged `>= 21` in the payout year for GSTV – Cash. |
| `assessableIncomeSgd` | number | `>= 0` | `30000` | IRAS Assessable Income (YA 2025 for 2026 payout; must be `<= S$39,000`). |
| `homeAnnualValueSgd` | number | `>= 0` | `15000` | IRAS Annual Value (AV) of residence (`<= S$21,000` -> S$850; `S$21,001–S$31,000` -> S$450; `> S$31,000` -> S$0). |
| `propertiesOwned` | integer | `0..10` | `1` | Must not own more than 1 property (`<= 1`). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Permanent GSTV – Cash (2026, S1)**:
   - Eligibility: Singapore Citizen, aged `>= 21`, `assessableIncomeSgd <= 39000`, `propertiesOwned <= 1`.
   - `homeAnnualValueSgd <= 21000`: **`S$850`**.
   - `21000 < homeAnnualValueSgd <= 31000`: **`S$450`**.
   - `homeAnnualValueSgd > 31000`: **`S$0`**.
2. **CDC Vouchers 2026 (S2)**:
   - Every Singaporean household receives **`S$800`** in 2026 tranches (50% participating heartland merchants/hawkers, 50% participating supermarkets).

### 3.3 Exact Calculation Algorithm
```text
gstvEligible = isSingaporeCitizen and (age >= 21) and (assessableIncomeSgd <= 39000) and (propertiesOwned <= 1)
if not gstvEligible or homeAnnualValueSgd > 31000:
  gstvCashSgd = 0
elif homeAnnualValueSgd <= 21000:
  gstvCashSgd = 850
else:
  gstvCashSgd = 450
cdcHouseholdSgd = isSingaporeCitizen ? 800 : 0
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (SC age 30, AI S$30,000, AV S$15,000, 1 property -> GSTV Cash S$850)**: `isSingaporeCitizen=true, age=30, assessableIncomeSgd=30000, homeAnnualValueSgd=15000, propertiesOwned=1, gstvCashSgd=850` (S1).
2. **Case 2 (SC age 30, AI S$39,000 exact ceiling, AV S$25,000 -> GSTV Cash S$450)**: `isSingaporeCitizen=true, age=30, assessableIncomeSgd=39000, homeAnnualValueSgd=25000, propertiesOwned=1, gstvCashSgd=450` (S1).
3. **Case 3 (SC age 30, AI S$40,000 exceeds S$39,000 ceiling -> GSTV Cash S$0)**: `isSingaporeCitizen=true, age=30, assessableIncomeSgd=40000, homeAnnualValueSgd=15000, propertiesOwned=1, gstvCashSgd=0` (S1).
4. **Case 4 (SC age 30, AI S$25,000, AV S$35,000 exceeds S$31,000 -> GSTV Cash S$0)**: `isSingaporeCitizen=true, age=30, assessableIncomeSgd=25000, homeAnnualValueSgd=35000, propertiesOwned=1, gstvCashSgd=0` (S1).
5. **Case 5 (SC household CDC Vouchers 2026 -> S$800 total)**: `isSingaporeCitizen=true, cdcHouseholdSgd=800` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Singapore 2026 GST Voucher Cash tiers (S$850/S$450, AI <= S$39k, AV <= S$21k/S$31k) and S$800 CDC Vouchers across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B11 | `verified-enacted-in-force` | Blind runtime audit of `calc.js` matched 2026 GSTV Cash (S$850/S$450, AI<=S$39k, AV<=S$21k/S$31k), CDC 2026 S$800, and all 5 spot checks; upgraded to R0-VERIFIED. | S1, S2 |
