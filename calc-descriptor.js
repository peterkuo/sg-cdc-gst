'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "sg-cdc-gst",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "SG",
    "jurisdiction": "SG-National",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "IRAS / MOF Singapore (GovBenefits) / CDC",
    "officialUrl": "https://www.govbenefits.gov.sg/about-us/gst-voucher/",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Singapore",
    "sources": [
      "GovBenefits GST Voucher - Cash (2026: S$850/S$450, AI <= S$39,000, AV <= S$21,000 / S$31,000)",
      "CDC Vouchers Scheme 2026 (S$300 Jan + S$500 Jun = S$800 per Singaporean household)",
      "IRAS 9% GST & F&B ++ service charge rule (10% SC + 9% GST on Sub+SC = 1.199)",
      "Singapore Budget 2026 FY2026 U-Save baseline (S$570/510/450/390/330; FY2025 max S$760/680/600/520/440)"
    ],
    "exclusions": [
      "Does not verify Singpass identity, tenancy rules, or non-standard restaurant service charge rates",
      "Enhanced FY2026 U-Save top-ups announced after Budget 2026 baseline await separate R0 LAW-SPEC review"
    ],
    "assumptions": [
      "GSTV Cash and CDC Vouchers 2026 assume Singapore Citizen residing in Singapore unless toggled otherwise",
      "Dining ++ assumes standard 10% service charge followed by 9% GST on (subtotal + service charge)"
    ]
  },
  "ruleSets": [
    {
      "id": "sg-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "sg2026"
    }
  ],
  "format": {
    "currency": "SGD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "chargeMode",
      "type": "enum",
      "options": [
        "plusplus",
        "gst_only",
        "nett"
      ],
      "default": "plusplus",
      "privacy": "private",
      "required": true
    },
    {
      "id": "billDirection",
      "type": "enum",
      "options": [
        "forward",
        "reverse"
      ],
      "default": "forward",
      "privacy": "private",
      "required": true
    },
    {
      "id": "billAmount",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "60.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "pax",
      "type": "integer",
      "min": "1",
      "max": "50",
      "default": "2",
      "privacy": "private",
      "required": true
    },
    {
      "id": "voucherOffset",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "0.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "gstDirection",
      "type": "enum",
      "options": [
        "excl_to_incl",
        "incl_to_excl"
      ],
      "default": "excl_to_incl",
      "privacy": "private",
      "required": true
    },
    {
      "id": "gstAmount",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "100.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "flatType",
      "type": "enum",
      "options": [
        "1-2",
        "3",
        "4",
        "5",
        "exec",
        "private"
      ],
      "default": "4",
      "privacy": "private",
      "required": true
    },
    {
      "id": "isSingaporeCitizen",
      "type": "boolean",
      "default": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "age",
      "type": "integer",
      "min": "0",
      "max": "120",
      "default": "30",
      "privacy": "private",
      "required": true
    },
    {
      "id": "propertiesOwned",
      "type": "integer",
      "min": "0",
      "max": "10",
      "default": "1",
      "privacy": "private",
      "required": true
    },
    {
      "id": "assessableIncomeSgd",
      "type": "money",
      "min": "0",
      "max": "100000000000",
      "default": "30000.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "homeAnnualValueSgd",
      "type": "money",
      "min": "0",
      "max": "100000000000",
      "default": "15000.00",
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "dining-pp-60-2pax",
      "kind": "synthetic",
      "values": {
        "chargeMode": "plusplus",
        "billDirection": "forward",
        "billAmount": "60.00",
        "pax": "2",
        "voucherOffset": "0.00"
      }
    },
    {
      "id": "gstv-cash-850-4rm",
      "kind": "synthetic",
      "values": {
        "flatType": "4",
        "isSingaporeCitizen": true,
        "age": "30",
        "propertiesOwned": "1",
        "assessableIncomeSgd": "30000.00",
        "homeAnnualValueSgd": "15000.00"
      }
    }
  ],
  "params": {
    "sg2026": {
      "gstPct": "9",
      "gstDivisor": "109",
      "serviceChargePct": "10",
      "plusPlusMilli": "1199",
      "nominalPpBps": "1990",
      "nominalGstBps": "900",
      "uSaveFy2026": {
        "3": {
          "annual": "510",
          "fy2025Max": "680"
        },
        "4": {
          "annual": "450",
          "fy2025Max": "600"
        },
        "5": {
          "annual": "390",
          "fy2025Max": "520"
        },
        "1-2": {
          "annual": "570",
          "fy2025Max": "760"
        },
        "exec": {
          "annual": "330",
          "fy2025Max": "440"
        },
        "private": {
          "annual": "0",
          "fy2025Max": "0"
        }
      },
      "gstvMinAge": "21",
      "gstvMaxProperties": "1",
      "gstvAiCapMinor": "3900000",
      "gstvAvTier1Minor": "2100000",
      "gstvAvTier2Minor": "3100000",
      "gstvCashHighSgd": "850",
      "gstvCashMidSgd": "450",
      "cdcJanSgd": "300",
      "cdcJunSgd": "500"
    }
  },
  "nodes": [
    {
      "id": "isPlusPlus",
      "op": "logic.eq",
      "args": [
        "$in.chargeMode",
        {
          "literal": "plusplus"
        }
      ]
    },
    {
      "id": "isGstOnly",
      "op": "logic.eq",
      "args": [
        "$in.chargeMode",
        {
          "literal": "gst_only"
        }
      ]
    },
    {
      "id": "isBillReverse",
      "op": "logic.eq",
      "args": [
        "$in.billDirection",
        {
          "literal": "reverse"
        }
      ]
    },
    {
      "id": "billPpFwdSc",
      "op": "math.mulDivRound",
      "args": [
        "$in.billAmount",
        "$p.serviceChargePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "billPpFwdSub",
      "op": "math.add",
      "args": [
        "$in.billAmount",
        "$n.billPpFwdSc"
      ]
    },
    {
      "id": "billPpFwdGst",
      "op": "math.mulDivRound",
      "args": [
        "$n.billPpFwdSub",
        "$p.gstPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "billPpFwdTotal",
      "op": "math.add",
      "args": [
        "$n.billPpFwdSub",
        "$n.billPpFwdGst"
      ]
    },
    {
      "id": "billPpRevBase",
      "op": "math.mulDivRound",
      "args": [
        "$in.billAmount",
        {
          "int": "1000"
        },
        "$p.plusPlusMilli"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "billPpRevSc",
      "op": "math.mulDivRound",
      "args": [
        "$n.billPpRevBase",
        "$p.serviceChargePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "billPpRevSub",
      "op": "math.add",
      "args": [
        "$n.billPpRevBase",
        "$n.billPpRevSc"
      ]
    },
    {
      "id": "billPpRevGst",
      "op": "math.sub",
      "args": [
        "$in.billAmount",
        "$n.billPpRevSub"
      ]
    },
    {
      "id": "billPpBase",
      "op": "logic.if",
      "args": [
        "$n.isBillReverse",
        "$n.billPpRevBase",
        "$in.billAmount"
      ]
    },
    {
      "id": "billPpSc",
      "op": "logic.if",
      "args": [
        "$n.isBillReverse",
        "$n.billPpRevSc",
        "$n.billPpFwdSc"
      ]
    },
    {
      "id": "billPpSub",
      "op": "logic.if",
      "args": [
        "$n.isBillReverse",
        "$n.billPpRevSub",
        "$n.billPpFwdSub"
      ]
    },
    {
      "id": "billPpGst",
      "op": "logic.if",
      "args": [
        "$n.isBillReverse",
        "$n.billPpRevGst",
        "$n.billPpFwdGst"
      ]
    },
    {
      "id": "billPpTotal",
      "op": "logic.if",
      "args": [
        "$n.isBillReverse",
        "$in.billAmount",
        "$n.billPpFwdTotal"
      ]
    },
    {
      "id": "billGoFwdGst",
      "op": "math.mulDivRound",
      "args": [
        "$in.billAmount",
        "$p.gstPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "billGoFwdTotal",
      "op": "math.add",
      "args": [
        "$in.billAmount",
        "$n.billGoFwdGst"
      ]
    },
    {
      "id": "billGoRevBase",
      "op": "math.mulDivRound",
      "args": [
        "$in.billAmount",
        {
          "int": "100"
        },
        "$p.gstDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "billGoRevGst",
      "op": "math.sub",
      "args": [
        "$in.billAmount",
        "$n.billGoRevBase"
      ]
    },
    {
      "id": "billGoBase",
      "op": "logic.if",
      "args": [
        "$n.isBillReverse",
        "$n.billGoRevBase",
        "$in.billAmount"
      ]
    },
    {
      "id": "billGoGst",
      "op": "logic.if",
      "args": [
        "$n.isBillReverse",
        "$n.billGoRevGst",
        "$n.billGoFwdGst"
      ]
    },
    {
      "id": "billGoTotal",
      "op": "logic.if",
      "args": [
        "$n.isBillReverse",
        "$in.billAmount",
        "$n.billGoFwdTotal"
      ]
    },
    {
      "id": "billNonPpBase",
      "op": "logic.if",
      "args": [
        "$n.isGstOnly",
        "$n.billGoBase",
        "$in.billAmount"
      ]
    },
    {
      "id": "billNonPpGst",
      "op": "logic.if",
      "args": [
        "$n.isGstOnly",
        "$n.billGoGst",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "billNonPpTotal",
      "op": "logic.if",
      "args": [
        "$n.isGstOnly",
        "$n.billGoTotal",
        "$in.billAmount"
      ]
    },
    {
      "id": "billBase",
      "op": "logic.if",
      "args": [
        "$n.isPlusPlus",
        "$n.billPpBase",
        "$n.billNonPpBase"
      ]
    },
    {
      "id": "billSc",
      "op": "logic.if",
      "args": [
        "$n.isPlusPlus",
        "$n.billPpSc",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "billSubWithSc",
      "op": "logic.if",
      "args": [
        "$n.isPlusPlus",
        "$n.billPpSub",
        "$n.billNonPpBase"
      ]
    },
    {
      "id": "billGst",
      "op": "logic.if",
      "args": [
        "$n.isPlusPlus",
        "$n.billPpGst",
        "$n.billNonPpGst"
      ]
    },
    {
      "id": "billTotal",
      "op": "logic.if",
      "args": [
        "$n.isPlusPlus",
        "$n.billPpTotal",
        "$n.billNonPpTotal"
      ]
    },
    {
      "id": "appliedOffset",
      "op": "math.min",
      "args": [
        "$n.billTotal",
        "$in.voucherOffset"
      ]
    },
    {
      "id": "payable",
      "op": "math.sub",
      "args": [
        "$n.billTotal",
        "$n.appliedOffset"
      ]
    },
    {
      "id": "perPax",
      "op": "math.divRound",
      "args": [
        "$n.payable",
        "$in.pax"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "splitLowCents",
      "op": "math.divRound",
      "args": [
        "$n.payable",
        "$in.pax"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "splitBaseSum",
      "op": "math.mul",
      "args": [
        "$n.splitLowCents",
        "$in.pax"
      ]
    },
    {
      "id": "splitHighCount",
      "op": "math.sub",
      "args": [
        "$n.payable",
        "$n.splitBaseSum"
      ]
    },
    {
      "id": "splitLowCount",
      "op": "math.sub",
      "args": [
        "$in.pax",
        "$n.splitHighCount"
      ]
    },
    {
      "id": "splitHighCents",
      "op": "math.add",
      "args": [
        "$n.splitLowCents",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "billNonPpNominalBps",
      "op": "logic.if",
      "args": [
        "$n.isGstOnly",
        "$p.nominalGstBps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "billNominalPctBpsRaw",
      "op": "logic.if",
      "args": [
        "$n.isPlusPlus",
        "$p.nominalPpBps",
        "$n.billNonPpNominalBps"
      ]
    },
    {
      "id": "billNominalPctBps",
      "op": "math.add",
      "args": [
        "$n.billNominalPctBpsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "hasBillBase",
      "op": "logic.gt",
      "args": [
        "$n.billBase",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeBillBase",
      "op": "math.max",
      "args": [
        "$n.billBase",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "billExtra",
      "op": "math.sub",
      "args": [
        "$n.billTotal",
        "$n.billBase"
      ]
    },
    {
      "id": "billEffRawBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.billExtra",
        {
          "int": "10000"
        },
        "$n.safeBillBase"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "billEffectivePctBps",
      "op": "logic.if",
      "args": [
        "$n.hasBillBase",
        "$n.billEffRawBps",
        "$n.billNominalPctBps"
      ]
    },
    {
      "id": "isGstInclToExcl",
      "op": "logic.eq",
      "args": [
        "$in.gstDirection",
        {
          "literal": "incl_to_excl"
        }
      ]
    },
    {
      "id": "gstFwdTax",
      "op": "math.mulDivRound",
      "args": [
        "$in.gstAmount",
        "$p.gstPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "gstFwdIncl",
      "op": "math.add",
      "args": [
        "$in.gstAmount",
        "$n.gstFwdTax"
      ]
    },
    {
      "id": "gstRevExcl",
      "op": "math.mulDivRound",
      "args": [
        "$in.gstAmount",
        {
          "int": "100"
        },
        "$p.gstDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "gstRevTax",
      "op": "math.sub",
      "args": [
        "$in.gstAmount",
        "$n.gstRevExcl"
      ]
    },
    {
      "id": "gstExclusive",
      "op": "logic.if",
      "args": [
        "$n.isGstInclToExcl",
        "$n.gstRevExcl",
        "$in.gstAmount"
      ]
    },
    {
      "id": "gstTax",
      "op": "logic.if",
      "args": [
        "$n.isGstInclToExcl",
        "$n.gstRevTax",
        "$n.gstFwdTax"
      ]
    },
    {
      "id": "gstInclusive",
      "op": "logic.if",
      "args": [
        "$n.isGstInclToExcl",
        "$in.gstAmount",
        "$n.gstFwdIncl"
      ]
    },
    {
      "id": "uSaveAnnualSgdRaw",
      "op": "lookup.exact",
      "args": [
        "$p.uSaveFy2026",
        "$in.flatType"
      ],
      "field": "annual"
    },
    {
      "id": "uSaveAnnualSgd",
      "op": "math.add",
      "args": [
        "$n.uSaveAnnualSgdRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "uSaveFy2025MaxSgdRaw",
      "op": "lookup.exact",
      "args": [
        "$p.uSaveFy2026",
        "$in.flatType"
      ],
      "field": "fy2025Max"
    },
    {
      "id": "uSaveFy2025MaxSgd",
      "op": "math.add",
      "args": [
        "$n.uSaveFy2025MaxSgdRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "uSaveQuarterlyAvg",
      "op": "math.mulDivRound",
      "args": [
        "$n.uSaveAnnualSgd",
        {
          "int": "100"
        },
        {
          "int": "4"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ageOk",
      "op": "logic.gte",
      "args": [
        "$in.age",
        "$p.gstvMinAge"
      ]
    },
    {
      "id": "aiOk",
      "op": "logic.lte",
      "args": [
        "$in.assessableIncomeSgd",
        "$p.gstvAiCapMinor"
      ]
    },
    {
      "id": "propOk",
      "op": "logic.lte",
      "args": [
        "$in.propertiesOwned",
        "$p.gstvMaxProperties"
      ]
    },
    {
      "id": "gstvEligible",
      "op": "logic.and",
      "args": [
        "$in.isSingaporeCitizen",
        "$n.ageOk",
        "$n.aiOk",
        "$n.propOk"
      ]
    },
    {
      "id": "avLe21",
      "op": "logic.lte",
      "args": [
        "$in.homeAnnualValueSgd",
        "$p.gstvAvTier1Minor"
      ]
    },
    {
      "id": "avLe31",
      "op": "logic.lte",
      "args": [
        "$in.homeAnnualValueSgd",
        "$p.gstvAvTier2Minor"
      ]
    },
    {
      "id": "gstvAvMidOrZero",
      "op": "logic.if",
      "args": [
        "$n.avLe31",
        "$p.gstvCashMidSgd",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "gstvAvTierPayout",
      "op": "logic.if",
      "args": [
        "$n.avLe21",
        "$p.gstvCashHighSgd",
        "$n.gstvAvMidOrZero"
      ]
    },
    {
      "id": "gstvCashSgdRaw",
      "op": "logic.if",
      "args": [
        "$n.gstvEligible",
        "$n.gstvAvTierPayout",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "gstvCashSgd",
      "op": "math.add",
      "args": [
        "$n.gstvCashSgdRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "cdcJanSgdRaw",
      "op": "logic.if",
      "args": [
        "$in.isSingaporeCitizen",
        "$p.cdcJanSgd",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "cdcJanSgd",
      "op": "math.add",
      "args": [
        "$n.cdcJanSgdRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "cdcJunSgdRaw",
      "op": "logic.if",
      "args": [
        "$in.isSingaporeCitizen",
        "$p.cdcJunSgd",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "cdcJunSgd",
      "op": "math.add",
      "args": [
        "$n.cdcJunSgdRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "cdcHouseholdSgd",
      "op": "math.add",
      "args": [
        "$n.cdcJanSgd",
        "$n.cdcJunSgd"
      ]
    },
    {
      "id": "uSavePlusCash",
      "op": "math.add",
      "args": [
        "$n.uSaveAnnualSgd",
        "$n.gstvCashSgd"
      ]
    },
    {
      "id": "totalHouseholdEstimateSgd",
      "op": "math.add",
      "args": [
        "$n.uSavePlusCash",
        "$n.cdcHouseholdSgd"
      ]
    }
  ],
  "outputs": [
    {
      "id": "billBase",
      "ref": "$n.billBase",
      "type": "money"
    },
    {
      "id": "billSc",
      "ref": "$n.billSc",
      "type": "money"
    },
    {
      "id": "billSubWithSc",
      "ref": "$n.billSubWithSc",
      "type": "money"
    },
    {
      "id": "billGst",
      "ref": "$n.billGst",
      "type": "money"
    },
    {
      "id": "billTotal",
      "ref": "$n.billTotal",
      "type": "money"
    },
    {
      "id": "appliedOffset",
      "ref": "$n.appliedOffset",
      "type": "money"
    },
    {
      "id": "payable",
      "ref": "$n.payable",
      "type": "money"
    },
    {
      "id": "perPax",
      "ref": "$n.perPax",
      "type": "money"
    },
    {
      "id": "splitLowCents",
      "ref": "$n.splitLowCents",
      "type": "money"
    },
    {
      "id": "splitHighCents",
      "ref": "$n.splitHighCents",
      "type": "money"
    },
    {
      "id": "splitHighCount",
      "ref": "$n.splitHighCount",
      "type": "integer",
      "unit": "pax"
    },
    {
      "id": "splitLowCount",
      "ref": "$n.splitLowCount",
      "type": "integer",
      "unit": "pax"
    },
    {
      "id": "billNominalPctBps",
      "ref": "$n.billNominalPctBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "billEffectivePctBps",
      "ref": "$n.billEffectivePctBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "gstExclusive",
      "ref": "$n.gstExclusive",
      "type": "money"
    },
    {
      "id": "gstTax",
      "ref": "$n.gstTax",
      "type": "money"
    },
    {
      "id": "gstInclusive",
      "ref": "$n.gstInclusive",
      "type": "money"
    },
    {
      "id": "uSaveAnnualSgd",
      "ref": "$n.uSaveAnnualSgd",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "uSaveFy2025MaxSgd",
      "ref": "$n.uSaveFy2025MaxSgd",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "uSaveQuarterlyAvg",
      "ref": "$n.uSaveQuarterlyAvg",
      "type": "money"
    },
    {
      "id": "gstvEligible",
      "ref": "$n.gstvEligible",
      "type": "boolean"
    },
    {
      "id": "gstvCashSgd",
      "ref": "$n.gstvCashSgd",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "cdcJanSgd",
      "ref": "$n.cdcJanSgd",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "cdcJunSgd",
      "ref": "$n.cdcJunSgd",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "cdcHouseholdSgd",
      "ref": "$n.cdcHouseholdSgd",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "totalHouseholdEstimateSgd",
      "ref": "$n.totalHouseholdEstimateSgd",
      "type": "integer",
      "unit": "SGD"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "payable",
          "gstInclusive",
          "totalHouseholdEstimateSgd"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "bill",
      "gst",
      "tiers"
    ]
  },
  "privacy": {
    "storage": "local",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "SG-LAW-CASE1-GSTV-850",
      "SG-LAW-CASE2-GSTV-450-AI-CEIL",
      "SG-LAW-CASE3-GSTV-0-AI-OVER",
      "SG-LAW-CASE4-GSTV-0-AV-OVER",
      "SG-LAW-CASE5-CDC-800",
      "SG-DINING-PP-100-FWD",
      "SG-DINING-PP-11990-REV-3PAX",
      "SG-DINING-PP-100-VOUCHER10-3PAX",
      "SG-GST-9PCT-EXCL-100",
      "SG-GST-9PCT-INCL-3755"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
