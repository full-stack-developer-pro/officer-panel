export const DISCIPLINARY_PDF_COORDS = {
  employeeName: { x: 154, y: 146 },
  positionPost: { x: 402, y: 146 },
  hireDate: { x: 127, y: 166 },
  dateOfIncident: { x: 407, y: 166 },
  dateOfReport: { x: 146, y: 186 },
  supervisorName: { x: 410, y: 186 },

  violations: {
    "No Call / No Show": { x: 76, y: 228 },
    Tardiness: { x: 328, y: 228 },

    "Abandoning Post": { x: 76, y: 248 },
    "Sleeping on Duty": { x: 328, y: 248 },

    "Failure to Follow Post Orders": { x: 76, y: 268 },
    Insubordination: { x: 328, y: 268 },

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

    Other: { x: 76, y: 400, textX: 114, textY: 396 },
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
    Suspension: { x: 435, y: 480, daysX: 499, daysY: 479 },

    Reassignment: { x: 76, y: 502 },
    Termination: { x: 182, y: 502 },
  },
  description: { x: 75, y: 540, lineHeight: 11, maxWidth: 450 },

  employeeSignature: { x: 190, y: 645, width: 80, height: 15 },
  employeeSignDate: { x: 424, y: 644 },

  supervisorSignature: { x: 178, y: 670, width: 80, height: 15 },
  supervisorSignDate: { x: 444, y: 663 },
};

export const SEPERATION_PDF_COORDS = {
  employeeName: { x: 188, y: 173 },
  hireDate: { x: 188, y: 194 },
  lastDayWorked: { x: 188, y: 214 },

  typeOfSeparation: {
    "Voluntary Quit": { x: 75, y: 252 },
    "No Show/No Call": { x: 327, y: 252 },

    "End of Assignment": { x: 75, y: 271 },
    Tardiness: { x: 327, y: 271 },

    "Abandoned Post": { x: 75, y: 291 },
    "Asleep on Duty": { x: 327, y: 291 },

    "Performance Issues": { x: 75, y: 310 },
    "Failure to Obey Orders": { x: 327, y: 310 },

    "Calling Off in Violation of Policy": { x: 75, y: 329 },
    "Abusive/Threatening Language or Behaviors": { x: 327, y: 329 },

    "Attendance Issues": { x: 75, y: 349 },
    "Sexual Harassment": { x: 327, y: 349 },

    "Client Conflict": { x: 75, y: 367 },
    "Uniform Violation": { x: 327, y: 367 },

    "Reduction of Workforce": { x: 75, y: 386 },
    "Refused Assignment": { x: 327, y: 386 },

    "Intoxicated on Duty": { x: 75, y: 407 },
    "Use of Client Phone": { x: 327, y: 407 },

    Insubordination: { x: 75, y: 426 },
    Other: { x: 327, y: 426, textX: 360, textY: 426 },
  },
  detailsComments: { x: 75, y: 468, lineHeight: 15, maxWidth: 750 },

  propertyReturned: {
    uniform: { x: 75, y: 556 },
    badgeId: { x: 75, y: 574 },
    radioEquipment: { x: 75, y: 594 },
    keysAccessCards: { x: 75, y: 614 },
    other: { x: 75, y: 633, textX: 114, textY: 633 },
  },
  employeeSignature: { x: 203, y: 670, width: 80, height: 15 },
  employeeSignatureDate: { x: 437, y: 670 },

  supervisorSignature: { x: 220, y: 691, width: 80, height: 15 },
  supervisorSignatureDate: { x: 437, y: 691 },
};
