export const DISCIPLINARY_PDF_COORDS = {
  employeeName: { x: 154, y: 146 },
  positionPost: { x: 402, y: 146 },
  hireDate: { x: 127, y: 166 },
  dateOfIncident: { x: 407, y: 166 },
  dateOfReport: { x: 146, y: 186 },
  supervisorName: { x: 410, y: 186 },

  violations: {
    "No Call / No Show": { x: 76, y: 228 },
    "Tardiness": { x: 328, y: 228 },

    "Abandoning Post": { x: 76, y: 248 },
    "Sleeping on Duty": { x: 328, y: 248 },

    "Failure to Follow Post Orders": { x: 76, y: 268 },
    "Insubordination": { x: 328, y: 268 },

    "Poor Job Performance": { x: 76, y: 292 },
    "Unprofessional Conduct": { x: 328, y: 292 },

    "Uniform Violation": { x: 76, y: 314 },
    "Intoxicated / Drugs on Duty": { x: 328, y: 314 },

    "Client Complaint": { x: 76, y: 335 },
    "Use of Client Equipment / Phone": { x: 328, y: 335 },

    "Refusal of Assignment": { x: 76, y: 357 },
    "Safety Violation": { x: 328, y: 357 },

    "Sexual Harassment": { x: 76, y: 378 },
    "Abusive and/or Threatening Language": { x: 328, y: 378 },

    "Other": { x: 76, y: 400, textX: 114, textY: 396 },
  },

  offenseLevels: {
    "First Offense": { x: 75, y: 440 },
    "Second Offense": { x: 186, y: 440 },
    "Third Offense": { x: 292, y: 440 },
    "Final Warning": { x: 400, y: 440 },
  },

  actions: {
    "Verbal Warning": { x: 76, y: 480 },
    "Written Warning": { x: 184, y: 480 },
    "Final Written Warning": { x: 292, y: 480 },
    "Suspension": { x: 435, y: 480, daysX: 499, daysY: 479 },

    "Reassignment": { x: 76, y: 502 },
    "Termination": { x: 182, y: 502 },
  },
  description: { x: 75, y: 540, lineHeight: 11, maxWidth: 450 },

  employeeSignature: { x: 168, y: 644, width: 150, height: 40 },
  employeeSignDate: { x: 424, y: 644 },

  supervisorSignature: { x: 173, y: 664, width: 150, height: 40 },
  supervisorSignDate: { x: 432, y: 664 },
};
