import React from "react";
import seal from "../images/seal.png";

const I9Form = () => {
  return (
    <>
      <div className="pdfPageOuter i9p1">
        <div className="pdfPageHeadFlex">
          <div className="pdfPageHeadL">
            <img src={seal} alt="seal" />
          </div>
          <div className="pdfPageHeadM">
            <h3 className="mb-1"> Employment Eligibility Verification</h3>
            <h5 className="mb-0">Department of Homeland Security</h5>
            <h6 className="mb-0 fw-normal">
              U.S. Citizenship and Immigration Services
            </h6>
          </div>
          <div className="pdfPageHeadR">
            <h5 className="mb-0">USCIS</h5>
            <h5 className="mb-0">Form I-9</h5>
            <p>OMB No.1615-0047</p>
            <p>Expires 05/31/2027</p>
          </div>
        </div>
        <div className="pdfSpacer"></div>
        <div className="pdfSmallSpacer mt-1"></div>
        <p className="mt-2 mb-1">
          <strong>
            START HERE: Employers must ensure the form instructions are
            available to employees when completing this form. Employers are
            liable for failing to comply with the requirements for completing
            this form. See below and the{" "}
            <a
              href="https://www.uscis.gov/i-9"
              target="_blank"
              rel="noreferrer"
            >
              Instructions
            </a>
            .
          </strong>
        </p>
        <p className="mb-1">
          <strong>ANTI-DISCRIMINATION NOTICE:</strong> All employees can choose
          which acceptable documentation to present for Form I-9. Employers
          cannot ask employees for documentation to verify information in{" "}
          <strong>Section 1</strong>, or specify which acceptable documentation
          employees must present for <strong>Section 2</strong> or Supplement B,
          Reverification and Rehire. Treating employees differently based on
          their citizenship, immigration status, or national origin may be
          illegal.
        </p>
        <div className="pdfTableHead">
          <p>
            <strong>Section 1. Employee Information and Attestation:</strong>{" "}
            Employees must complete and sign Section 1 of Form I-9 no later than
            the <strong>first day of employment</strong>, but not before
            accepting a job offer.{" "}
          </p>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s1LastName">Last Name (Family Name)</label>
            <input type="text" id="s1LastName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1FirstName">First Name (Given Name) </label>
            <input type="text" id="s1FirstName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1MiddleName">Middle Initial (if any)</label>
            <input type="text" id="s1MiddleName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1OtherLastName">Other Last Names Used (if any)</label>
            <input type="text" id="s1OtherLastName" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s1Address">Address (Street Number and Name) </label>
            <input type="text" id="s1Address" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1AptNumber">Apt. Number (if any) </label>
            <input type="text" id="s1AptNumber" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1City">City or Town </label>
            <input type="text" id="s1City" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1State">State </label>
            <input type="text" id="s1State" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1ZipCode">ZIP Code </label>
            <input type="text" id="s1ZipCode" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s1Dob">Date of Birth (mm/dd/yyyy) </label>
            <input type="text" id="s1Dob" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1UsSSN">U.S. Social Security Number </label>
            <input type="text" id="s1UsSSN" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1EmailAddress">Employee's Email Address</label>
            <input type="text" id="s1EmailAddress" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1Telephone">Employee's Telephone Number</label>
            <input type="text" id="s1Telephone" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner withText">
            <p>
              <strong>
                I am aware that federal law provides for imprisonment and/or
                fines for false statements, or the use of false documents, in
                connection with the completion of this form. I attest, under
                penalty of perjury, that this information, including my
                selection of the box attesting to my citizenship or immigration
                status, is true and correct.{" "}
              </strong>
            </p>
          </div>
          <div className="pdfTableInputInnerTwo">
            <p>
              Check one of the following boxes to attest to your citizenship or
              immigration status (See page 2 and 3 of the instructions.):
            </p>
            <input type="radio" name="citizen" id="UsCitizen" />
            <label className="ms-1 d-inline" for="UsCitizen">
              1. A citizen of the United States
            </label>
            <br />
            <input type="radio" name="citizen" id="NonCitizen" />
            <label className="ms-1 d-inline" for="NonCitizen">
              2. A noncitizen national of the United States (See Instructions.)
            </label>
            <div className="d-flex">
              <div>
                {" "}
                <input type="radio" name="citizen" id="LawfulPR" />
                <label className="ms-1 d-inline" for="LawfulPR">
                  3. A lawful permanent resident (Enter USCIS or A-Number.)
                </label>
              </div>
              <div>
                <input type="text" id="s1LawfulPR" className="pdfInput ms-2" />
              </div>
            </div>
            <div className="d-flex">
              <div>
                {" "}
                <input type="radio" name="citizen" id="AlienAuth" />
                <label className="ms-1 d-inline" for="AlienAuth">
                  4. An alien authorized to work until (exp. date, if any)
                </label>
              </div>
              <div>
                <input type="text" id="s1AlienAuth" className="pdfInput ms-2" />
              </div>
            </div>
            <p className="mt-2">
              If you check Item Number 4., enter one of these:{" "}
            </p>
            <div className="d-flex align-items-stretch gap-1 mt-1">
              <div className="pdfInputColumn">
                <label for="s1USCIS">
                  <strong>USCIS A-Number</strong>
                </label>
                <input type="text" id="s1USCIS" className="pdfInput" />
              </div>
              <p>OR</p>
              <div className="pdfInputColumn">
                <label for="s1AdmissionNumber">
                  <strong>Form I-94 Admission Number</strong>
                </label>
                <input
                  type="text"
                  id="s1AdmissionNumber"
                  className="pdfInput"
                />
              </div>
              <p>OR</p>
              <div className="pdfInputColumn">
                <label for="s1ForeignPassportNumber">
                  <strong>
                    Foreign Passport Number and Country of Issuance
                  </strong>
                </label>
                <input
                  type="text"
                  id="s1ForeignPassportNumber"
                  className="pdfInput"
                />
              </div>
            </div>
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s1SignatureOfEmployee">Signature of Employee </label>
            <input
              type="text"
              id="s1SignatureOfEmployee"
              className="pdfInput"
            />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1DateToday">Today's Date (mm/dd/yyyy) </label>
            <input type="text" id="s1DateToday" className="pdfInput" />
          </div>
        </div>
        <div className="formBottom">
          <p>
            If a preparer and/or translator assisted you in completing Section
            1, that person MUST complete the <br />
            <a
              href="https://www.uscis.gov/i-9"
              target="_blank"
              rel="noreferrer"
            >
              Preparer and/or Translator Certification
            </a>{" "}
            on Page 3.
          </p>
        </div>
        <div className="pdfTableHead">
          <p>
            <strong>Section 2. Employer Review and Verification:</strong>{" "}
            Employers or their authorized representative must complete and sign
            Section 2 within three business days after the employee's first day
            of employment, and must physically examine, or examine consistent
            with an alternative procedure authorized by the Secretary of DHS,
            documentation from List A OR a combination of documentation from
            List B and List C. Enter any additional documentation in the
            Additional Information box; see Instructions
          </p>
        </div>
        <div className="pdfS2Flex">
          <div className="pdfS2FlexInner">
            <div className="pdfS2FlexHead">
              <p>
                <strong>List A </strong>
              </p>
            </div>
            <div className="pdfS2InputFlex">
              <label for="s2DocumentOneTitle">
                <strong>Document Title 1</strong>
              </label>
              <input type="text" id="s2DocumentOneTitle" className="pdfInput" />
            </div>
            <div className="pdfS2InputFlex">
              <label for="s2DocumentOneIssuingAuthority">
                Issuing Authority
              </label>
              <input
                type="text"
                id="s2DocumentOneIssuingAuthority"
                className="pdfInput"
              />
            </div>
            <div className="pdfS2InputFlex">
              <label for="s2DocumentOneNumber">Document Number (if any)</label>
              <input
                type="text"
                id="s2DocumentOneNumber"
                className="pdfInput"
              />
            </div>
            <div className="pdfS2InputFlex">
              <label for="s2DocumentOneExpiryDate">
                Expiration Date (if any)
              </label>
              <input
                type="text"
                id="s2DocumentOneExpiryDate"
                className="pdfInput"
              />
            </div>
            <div className="pdfS2InputFlex">
              <label for="s2DocumentTwoTitle">
                <strong>Document Title 2 (if any)</strong>
              </label>
              <input type="text" id="s2DocumentTwoTitle" className="pdfInput" />
            </div>
            <div className="pdfS2InputFlex">
              <label for="s2DocumentTwoIssuingAuthority">
                Issuing Authority
              </label>
              <input
                type="text"
                id="s2DocumentTwoIssuingAuthority"
                className="pdfInput"
              />
            </div>
            <div className="pdfS2InputFlex">
              <label for="s2DocumentTwoNumber">Document Number (if any)</label>
              <input
                type="text"
                id="s2DocumentTwoNumber"
                className="pdfInput"
              />
            </div>
            <div className="pdfS2InputFlex">
              <label for="s2DocumentTwoExpiryDate">
                Expiration Date (if any)
              </label>
              <input
                type="text"
                id="s2DocumentTwoExpiryDate"
                className="pdfInput"
              />
            </div>
            <div className="pdfS2InputFlex">
              <label for="s2DocumentThreeTitle">
                <strong>Document Title 3 (if any)</strong>
              </label>
              <input
                type="text"
                id="s2DocumentThreeTitle"
                className="pdfInput"
              />
            </div>
            <div className="pdfS2InputFlex">
              <label for="s2DocumentThreeIssuingAuthority">
                Issuing Authority
              </label>
              <input
                type="text"
                id="s2DocumentThreeIssuingAuthority"
                className="pdfInput"
              />
            </div>
            <div className="pdfS2InputFlex">
              <label for="s2DocumentThreeNumber">
                Document Number (if any)
              </label>
              <input
                type="text"
                id="s2DocumentThreeNumber"
                className="pdfInput"
              />
            </div>
            <div className="pdfS2InputFlex">
              <label for="s2DocumentThreeExpiryDate">
                Expiration Date (if any)
              </label>
              <input
                type="text"
                id="s2DocumentThreeExpiryDate"
                className="pdfInput"
              />
            </div>
          </div>
          <div className="pdfS2FlexInner">
            <div className="d-flex">
              <div className="w-50 border-end border-black">
                <div className="pdfS2FlexHead">
                  <p>
                    <strong>List B </strong>
                  </p>
                </div>
                <div className="pdfS2InputFlex">
                  <input
                    type="text"
                    id="s2ListBOne"
                    className="pdfInput pb-1"
                  />
                </div>
                <div className="pdfS2InputFlex">
                  <input
                    type="text"
                    id="s2ListBTwo"
                    className="pdfInput pb-1"
                  />
                </div>
                <div className="pdfS2InputFlex">
                  <input
                    type="text"
                    id="s2ListBThree"
                    className="pdfInput pb-1"
                  />
                </div>
                <div className="pdfS2InputFlex">
                  <input
                    type="text"
                    id="s2ListBFour"
                    className="pdfInput pb-1"
                  />
                </div>
              </div>
              <div className="w-50 border-end border-black">
                <div className="pdfS2FlexHead">
                  <p>
                    <strong>List C </strong>
                  </p>
                </div>
                <div className="pdfS2InputFlex">
                  <input
                    type="text"
                    id="s2ListCOne"
                    className="pdfInput pb-1"
                  />
                </div>
                <div className="pdfS2InputFlex">
                  <input
                    type="text"
                    id="s2ListCTwo"
                    className="pdfInput pb-1"
                  />
                </div>
                <div className="pdfS2InputFlex">
                  <input
                    type="text"
                    id="s2ListCThree"
                    className="pdfInput pb-1"
                  />
                </div>
                <div className="pdfS2InputFlex">
                  <input
                    type="text"
                    id="s2ListCFour"
                    className="pdfInput pb-1"
                  />
                </div>
              </div>
            </div>
            <div className="pdfS2FlexHead  border-end border-black">
              <p>
                <strong>Additional Information</strong>
              </p>
            </div>
            <textarea
              type="text"
              rows={5}
              id="s2AdditionalInformtaion"
              className="pdfInput border-end border-black"
            />
            <div className="p-1 d-flex align-items-start">
              <input type="checkbox" name="" id="Dhs" />
              <label for="Dhs" className="d-inline ms-1">
                Check here if you used an alternative procedure authorized by
                DHS to examine documents.
              </label>
            </div>
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner w-75">
            <p>
              <strong>
                Certification: I attest, under penalty of perjury, that (1) I
                have examined the documentation presented by the above-named
                employee, (2) the above-listed documentation appears to be
                genuine and to relate to the employee named, and (3) to the best
                of my knowledge, the employee is authorized to work in the
                United States.{" "}
              </strong>
            </p>
          </div>
          <div className="pdfTableInputInner justify-content-end">
            <label for="s1FirstDayEmployment">
              First Day of Employment (mm/dd/yyyy):
            </label>
            <input type="text" id="s1FirstDayEmployment" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s2AuthorizedName">
              Last Name, First Name and Title of Employer or Authorized
              Representative{" "}
            </label>
            <input type="text" id="s2AuthorizedName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s2SignatureOfEmployer">
              Signature of Employer or Authorized Representative{" "}
            </label>
            <input
              type="text"
              id="s2SignatureOfEmployer"
              className="pdfInput"
            />
          </div>
          <div className="pdfTableInputInner">
            <label for="s2TodayDate">Today's Date (mm/dd/yyyy)</label>
            <input type="text" id="s2TodayDate" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s2OrganizationName">
              Employer's Business or Organization Name
            </label>
            <input type="text" id="s2OrganizationName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s2EmployerBusiness">
              Employer's Business or Organization Address, City or Town, State,
              ZIP Code
            </label>
            <input type="text" id="s2EmployerBusiness" className="pdfInput" />
          </div>
        </div>
        <p className="text-center border-bottom border-black">
          <strong>
            For reverification or rehire, complete{" "}
            <a
              href="https://www.uscis.gov/i-9"
              target="_blank"
              rel="noreferrer"
            >
              Supplement B, Reverification and Rehire
            </a>{" "}
            on Page 4.
          </strong>
        </p>
        <div className="d-flex gap-3 justify-content-between mt-1">
          <p>Form I-9 Edition 01/20/25</p>
          <p>Page 1 of 4 </p>
        </div>
      </div>
      <div className="pdfPageOuter i9p2">
        <div className="pdfSpacer"></div>
        <div className="pdfSmallSpacer mt-1"></div>
        <h4 className="text-center">LISTS OF ACCEPTABLE DOCUMENTS</h4>
        <p className="text-center">
          All documents containing an expiration date must be unexpired.{" "}
        </p>
        <p className="text-center">
          * Documents extended by the issuing authority are considered
          unexpired.
        </p>
        <p className="text-center">
          {" "}
          Employees may present one selection from List A or a
        </p>
        <p className="text-center">
          {" "}
          combination of one selection from List B and one selection from List C
        </p>
        <p className="text-center">
          <strong>
            Examples of many of these documents appear in the Handbook for
            Employers (M-274).{" "}
          </strong>
        </p>
        <table className="table table-bordered border-black mt-2 mb-1">
          <thead>
            <tr>
              <th>
                <p className="text-center">
                  <strong>
                    LIST A<br />
                    Documents that Establish Both Identity and Employment
                    Authorization
                  </strong>
                </p>
              </th>
              <th>
                <p className="text-center">
                  <strong>OR</strong>
                </p>
              </th>
              <th>
                <p className="text-center">
                  <strong>
                    LIST B<br />
                    Documents that Establish Identity
                  </strong>
                </p>
              </th>
              <th>
                <p className="text-center">
                  <strong>AND</strong>
                </p>
              </th>
              <th>
                <p className="text-center">
                  <strong>
                    LIST C<br />
                    Documents that Establish Employment Authorization
                  </strong>
                </p>
              </th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>
                <ol>
                  <li>U.S. Passport or U.S. Passport Card</li>
                  <li>
                    Permanent Resident Card or Alien Registration Receipt Card
                    (Form I-551)
                  </li>
                  <li>
                    Foreign passport that contains a temporary I-551 stamp or
                    temporary I-551 printed notation on a machine-readable
                    immigrant visa
                  </li>
                  <li>
                    Employment Authorization Document that contains a photograph
                    (Form I-766)
                  </li>

                  <li>
                    For an individual temporarily authorized to work for a
                    specific employer because of his or her status or parole:
                    <br />
                    <p>a. Foreign passport; and</p>
                    <p>
                      b. Form I-94 or Form I-94A that has the following:
                      <ul>
                        <li>The same name as the passport; and</li>
                        <li>
                          An endorsement of the individual's status or parole as
                          long as that period of endorsement has not yet expired
                          and the proposed employment is not in conflict with
                          any restrictions or limitations identified on the
                          form.
                        </li>
                      </ul>
                    </p>
                  </li>

                  <li>
                    Passport from the Federated States of Micronesia (FSM) or
                    the Republic of the Marshall Islands (RMI) with Form I-94 or
                    Form I-94A indicating nonimmigrant admission under the
                    Compact of Free Association Between the United States and
                    the FSM or RMI
                  </li>
                </ol>
              </td>

              <td></td>

              <td>
                <ol>
                  <li>
                    Driver’s license or ID card issued by a State or outlying
                    possession of the U.S. with a photograph or identifying
                    information (name, date of birth, sex, height, eye color,
                    address)
                  </li>
                  <li>
                    ID card issued by federal, state, or local government
                    agencies with a photograph or identifying information (name,
                    DOB, sex, height, eye color, address)
                  </li>
                  <li>School ID card with a photograph</li>
                  <li>Voter’s registration card</li>
                  <li>U.S. Military card or draft record</li>
                  <li>Military dependent’s ID card</li>
                  <li>U.S. Coast Guard Merchant Mariner Card</li>
                  <li>Native American tribal document</li>
                  <li>
                    Driver’s license issued by a Canadian government authority
                  </li>
                </ol>

                <p className="fw-bold mt-3">
                  For persons under age 18 who are unable to present a document
                  listed above:
                </p>

                <ol start="10">
                  <li>School record or report card</li>
                  <li>Clinic, doctor, or hospital record</li>
                  <li>Day-care or nursery school record</li>
                </ol>
              </td>

              <td></td>

              <td>
                <ol>
                  <li>
                    A Social Security Account Number card, unless the card
                    includes one of the following restrictions:
                    <ul style={{ listStyle: "circle" }}>
                      <li>NOT VALID FOR EMPLOYMENT</li>
                      <li>VALID FOR WORK ONLY WITH INS AUTHORIZATION</li>
                      <li>VALID FOR WORK ONLY WITH DHS AUTHORIZATION</li>
                    </ul>
                  </li>

                  <li>
                    Certification of report of birth issued by the Department of
                    State (Forms DS-1350, FS-545, FS-240)
                  </li>

                  <li>
                    Original or certified copy of birth certificate issued by a
                    State, county, municipal authority, or outlying possession
                    of the U.S. bearing an official seal
                  </li>

                  <li>Native American tribal document</li>

                  <li>U.S. Citizen ID Card (Form I-197)</li>

                  <li>
                    Identification Card for Use of Resident Citizen in the
                    United States (Form I-179)
                  </li>

                  <li>
                    Employment authorization document issued by the Department
                    of Homeland Security
                    <br />
                    For examples, see{" "}
                    <a
                      href="https://www.uscis.gov/i-9-central/form-i-9-resources/handbook-for-employers-m-274/70-evidence-of-employment-authorization-for-certain-categories"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Section 7
                    </a>
                    and{" "}
                    <a
                      href="https://www.uscis.gov/i-9-central/form-i-9-resources/handbook-for-employers-m-274/130-acceptable-documents-for-verifying-employment-authorization-and-identity/133-list-c-documents-that-establish-employment-authorization"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Section 13
                    </a>{" "}
                    of the M-274 on{" "}
                    <a
                      href="https://www.uscis.gov/i-9-central"
                      target="_blank"
                      rel="noreferrer"
                    >
                      uscis.gov/i-9-central
                    </a>
                    .
                    <br />
                    The Form I-766, Employment Authorization Document, is a List
                    A, Item Number 4. document, not a List C document.
                  </li>
                </ol>
              </td>
            </tr>
          </tbody>
        </table>
        <h4 className="text-center">Acceptable Receipts</h4>
        <p className="text-center">
          May be presented in lieu of a document listed above for a temporary
          period.
          <br />
          For receipt validity dates, see the M-274.{" "}
        </p>
        <table className="table table-bordered border-black mt-2 mb-1">
          <tbody>
            <tr>
              <td>
                <ul>
                  <li>
                    Receipt for a replacement of a lost, stolen, or damaged List
                    A document.
                  </li>
                  <li>
                    {" "}
                    Form I-94 issued to a lawful permanent resident that
                    contains an I-551 stamp and a photograph of the individual.
                  </li>
                  <li>
                    {" "}
                    Form I-94 with “RE” notation or refugee stamp issued to a
                    refugee.
                  </li>
                </ul>
              </td>
              <td>
                <p className="text-center">
                  <strong>OR</strong>
                </p>
              </td>
              <td>
                <p>
                  Receipt for a replacement of a lost, stolen, or damaged List B
                  document.
                </p>
              </td>
              <td>
                {" "}
                <p className="text-center">
                  <strong>AND</strong>
                </p>
              </td>
              <td>
                <p>
                  Receipt for a replacement of a lost, stolen, or damaged List C
                  document.
                </p>
              </td>
            </tr>
          </tbody>
        </table>
        <p className="border-bottom border-black pb-1">
          *Refer to the Employment Authorization Extensions page on{" "}
          <a
            href="https://www.uscis.gov/i-9-central/form-i-9-acceptable-documents/employment-authorization-extensions"
            target="_blank"
            rel="noreferrer"
          >
            I-9 Central
          </a>{" "}
          for more information.
        </p>
        <div className="d-flex gap-3 justify-content-between mt-1">
          <p>Form I-9 Edition 01/20/25</p>
          <p>Page 2 of 4 </p>
        </div>
      </div>
      <div className="pdfPageOuter i9p3">
        <div className="pdfPageHeadFlex">
          <div className="pdfPageHeadL">
            <img src={seal} alt="seal" />
          </div>
          <div className="pdfPageHeadM">
            <h3 className="mb-1">
              {" "}
              Supplement A,
              <br />
              Preparer and/or Translator Certification for Section 1
            </h3>
            <h5 className="mb-0">Department of Homeland Security</h5>
            <h6 className="mb-0 fw-normal">
              U.S. Citizenship and Immigration Services
            </h6>
          </div>
          <div className="pdfPageHeadR">
            <h5 className="mb-0">USCIS</h5>
            <h5 className="mb-0">Form I-9</h5>
            <h5 className="mb-0">Supplement A</h5>
            <p>OMB No. 1615-0047</p>
            <p>Expires 05/31/2027</p>
          </div>
        </div>
        <div className="pdfSpacer"></div>
        <div className="pdfSmallSpacer mt-1"></div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s1LastName">
              Last Name (Family Name) from Section 1.{" "}
            </label>
            <input type="text" id="s1LastName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1FirstName">
              First Name (Given Name) from Section 1.
            </label>
            <input type="text" id="s1FirstName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1MiddleName">
              Middle initial (if any) from Section 1.
            </label>
            <input type="text" id="s1MiddleName" className="pdfInput" />
          </div>
        </div>
        <p className="mt-1 mb-2">
          <strong>Instructions:</strong> This supplement must be completed by
          any preparer and/or translator who assists an employee in completing
          Section 1 of Form I-9. The preparer and/or translator must enter the
          employee's name in the spaces provided above. Each preparer or
          translator must complete, sign, and date a separate certification
          area. Employers must retain completed supplement sheets with the
          employee's completed Form I-9.{" "}
        </p>
        <p className="mb-2">
          <strong>
            I attest, under penalty of perjury, that I have assisted in the
            completion of Section 1 of this form and that to the best of my
            knowledge the information is true and correct.
          </strong>
        </p>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s3P1SignatureOfPreparer">
              Signature of Preparer or Translator
            </label>
            <input
              type="text"
              id="s3P1SignatureOfPreparer"
              className="pdfInput"
            />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P1Date">Date (mm/dd/yyyy)</label>
            <input type="text" id="s3P1Date" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s3P1LastNameFamily">Last Name (Family Name)</label>
            <input type="text" id="s3P1LastNameFamily" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P1FirstNameGiven">First Name (Given Name) </label>
            <input type="text" id="s3P1FirstNameGiven" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P1MiddleInitial">Middle Initial (if any) </label>
            <input type="text" id="s3P1MiddleInitial" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s3P1Address">Address (Street Number and Name)</label>
            <input type="text" id="s3P1Address" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P1City">City or Town</label>
            <input type="text" id="s3P1City" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P1State">State</label>
            <input type="text" id="s3P1State" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P1ZipCode">ZIP Code</label>
            <input type="text" id="s3P1ZipCode" className="pdfInput" />
          </div>
        </div>
        <p className="my-2">
          <strong>
            I attest, under penalty of perjury, that I have assisted in the
            completion of Section 1 of this form and that to the best of my
            knowledge the information is true and correct.
          </strong>
        </p>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s3P2SignatureOfPreparer">
              Signature of Preparer or Translator
            </label>
            <input
              type="text"
              id="s3P2SignatureOfPreparer"
              className="pdfInput"
            />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P2Date">Date (mm/dd/yyyy)</label>
            <input type="text" id="s3P2Date" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s3P2LastNameFamily">Last Name (Family Name)</label>
            <input type="text" id="s3P2LastNameFamily" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P2FirstNameGiven">First Name (Given Name) </label>
            <input type="text" id="s3P2FirstNameGiven" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P2MiddleInitial">Middle Initial (if any) </label>
            <input type="text" id="s3P2MiddleInitial" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s3P2Address">Address (Street Number and Name)</label>
            <input type="text" id="s3P2Address" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P2City">City or Town</label>
            <input type="text" id="s3P2City" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P2State">State</label>
            <input type="text" id="s3P2State" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P2ZipCode">ZIP Code</label>
            <input type="text" id="s3P2ZipCode" className="pdfInput" />
          </div>
        </div>
        <p className="my-2">
          <strong>
            I attest, under penalty of perjury, that I have assisted in the
            completion of Section 1 of this form and that to the best of my
            knowledge the information is true and correct.
          </strong>
        </p>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s3P3SignatureOfPreparer">
              Signature of Preparer or Translator
            </label>
            <input
              type="text"
              id="s3P3SignatureOfPreparer"
              className="pdfInput"
            />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P3Date">Date (mm/dd/yyyy)</label>
            <input type="text" id="s3P3Date" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s3P3LastNameFamily">Last Name (Family Name)</label>
            <input type="text" id="s3P3LastNameFamily" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P3FirstNameGiven">First Name (Given Name) </label>
            <input type="text" id="s3P3FirstNameGiven" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P3MiddleInitial">Middle Initial (if any) </label>
            <input type="text" id="s3P3MiddleInitial" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s3P3Address">Address (Street Number and Name)</label>
            <input type="text" id="s3P3Address" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P3City">City or Town</label>
            <input type="text" id="s3P3City" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P3State">State</label>
            <input type="text" id="s3P3State" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P3ZipCode">ZIP Code</label>
            <input type="text" id="s3P3ZipCode" className="pdfInput" />
          </div>
        </div>
        <p className="my-2">
          <strong>
            I attest, under penalty of perjury, that I have assisted in the
            completion of Section 1 of this form and that to the best of my
            knowledge the information is true and correct.
          </strong>
        </p>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s3P4SignatureOfPreparer">
              Signature of Preparer or Translator
            </label>
            <input
              type="text"
              id="s3P4SignatureOfPreparer"
              className="pdfInput"
            />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P4Date">Date (mm/dd/yyyy)</label>
            <input type="text" id="s3P4Date" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s3P4LastNameFamily">Last Name (Family Name)</label>
            <input type="text" id="s3P4LastNameFamily" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P4FirstNameGiven">First Name (Given Name) </label>
            <input type="text" id="s3P4FirstNameGiven" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P4MiddleInitial">Middle Initial (if any) </label>
            <input type="text" id="s3P4MiddleInitial" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s3P4Address">Address (Street Number and Name)</label>
            <input type="text" id="s3P4Address" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P4City">City or Town</label>
            <input type="text" id="s3P4City" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P4State">State</label>
            <input type="text" id="s3P4State" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P4ZipCode">ZIP Code</label>
            <input type="text" id="s3P4ZipCode" className="pdfInput" />
          </div>
        </div>
        <div className="d-flex gap-3 justify-content-between mt-4 border-top border-black pt-1">
          <p>Form I-9 Edition 01/20/25</p>
          <p>Page 3 of 4 </p>
        </div>
      </div>
      <div className="pdfPageOuter i9p4">
        <div className="pdfPageHeadFlex">
          <div className="pdfPageHeadL">
            <img src={seal} alt="seal" />
          </div>
          <div className="pdfPageHeadM">
            <h3 className="mb-1">
              {" "}
              Supplement B,
              <br />
              Reverification and Rehire (formerly Section 3)
            </h3>
            <h5 className="mb-0">Department of Homeland Security</h5>
            <h6 className="mb-0 fw-normal">
              U.S. Citizenship and Immigration Services
            </h6>
          </div>
          <div className="pdfPageHeadR">
            <h5 className="mb-0">USCIS</h5>
            <h5 className="mb-0">Form I-9</h5>
            <h5 className="mb-0">Supplement B</h5>
            <p>OMB No. 1615-0047</p>
            <p>Expires 05/31/2027</p>
          </div>
        </div>
        <div className="pdfSpacer"></div>
        <div className="pdfSmallSpacer mt-1"></div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s1LastName">
              Last Name (Family Name) from Section 1.{" "}
            </label>
            <input type="text" id="s1LastName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1FirstName">
              First Name (Given Name) from Section 1.
            </label>
            <input type="text" id="s1FirstName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1MiddleName">
              Middle initial (if any) from Section 1.
            </label>
            <input type="text" id="s1MiddleName" className="pdfInput" />
          </div>
        </div>
        <p className="mt-1 mb-2">
          <strong>
            Instructions: This supplement replaces Section 3 on the previous
            version of Form I-9. Only use this page if your employee requires
            reverification, is rehired within three years of the date the
            original Form I-9 was completed, or provides proof of a legal name
            change. Enter the employee's name in the fields above. Use a new
            section for each reverification or rehire. Review the Form I-9
            instructions before completing this page. Keep this page as part of
            the employee's Form I-9 record. Additional guidance can be found in
            the
            <br />
            <a
              href="https://www.uscis.gov/i-9-central/form-i-9-resources/handbook-for-employers-m-274"
              target="_blank"
              rel="noreferrer"
            >
              Handbook for Employers: Guidance for Completing Form I-9 (M-274)
            </a>
          </strong>
        </p>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P1Date">Date (mm/dd/yyyy)</label>
            <input type="text" id="s4P1Date" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P1LastName">Last Name (Family Name)</label>
            <input type="text" id="s4P1LastName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P1FirstName">First Name (Given Name) </label>
            <input type="text" id="s4P1FirstName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P1MiddleName">Middle Initial</label>
            <input type="text" id="s4P1MiddleName" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableHead">
          <p>
            Reverification: If the employee requires reverification, your
            employee can choose to present any acceptable List A or List C
            documentation to show continued employment authorization. Enter the
            document information in the spaces below.
          </p>
        </div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P1DocTitle">Document Title</label>
            <input type="text" id="s4P1DocTitle" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P1DocNumber">Document Number (if any) </label>
            <input type="text" id="s4P1DocNumber" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P1ExpirationDate">
              Expiration Date (if any) (mm/dd/yyyy)
            </label>
            <input type="text" id="s4P1ExpirationDate" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableHead">
          <p>
            <strong>
              I attest, under penalty of perjury, that to the best of my
              knowledge, this employee is authorized to work in the United
              States, and if the employee presented documentation, the
              documentation I examined appears to be genuine and to relate to
              the individual who presented it.
            </strong>
          </p>
        </div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P1NameOfEmployer">
              Name of Employer or Authorized Representative{" "}
            </label>
            <input type="text" id="s4P1NameOfEmployer" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P1SignatureOfEmployer">
              Signature of Employer or Authorized Representative
            </label>
            <input
              type="text"
              id="s4P1SignatureOfEmployer"
              className="pdfInput"
            />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P1TodayDate">Today's Date (mm/dd/yyyy)</label>
            <input type="text" id="s4P1TodayDate" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P1AdditionalInformation">
              Additional Information (Initial and date each notation.){" "}
            </label>
            <input
              type="text"
              id="s4P1AdditionalInformation"
              className="pdfInput"
            />
          </div>
          <div className="pdfTableInputInner">
            <div className="p-1 d-flex align-items-start">
              <input type="checkbox" name="" id="s4P1AlternateDhs" />
              <label for="s4P1AlternateDhs" className="d-inline ms-1">
                Check here if you used an alternative procedure authorized by
                DHS to examine documents.
              </label>
            </div>
          </div>
        </div>
        <div className="pdfTableHead"></div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P2Date">Date (mm/dd/yyyy)</label>
            <input type="text" id="s4P2Date" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P2LastName">Last Name (Family Name)</label>
            <input type="text" id="s4P2LastName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P2FirstName">First Name (Given Name) </label>
            <input type="text" id="s4P2FirstName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P2MiddleName">Middle Initial</label>
            <input type="text" id="s4P2MiddleName" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableHead">
          <p>
            Reverification: If the employee requires reverification, your
            employee can choose to present any acceptable List A or List C
            documentation to show continued employment authorization. Enter the
            document information in the spaces below.
          </p>
        </div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P2DocTitle">Document Title</label>
            <input type="text" id="s4P2DocTitle" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P2DocNumber">Document Number (if any) </label>
            <input type="text" id="s4P2DocNumber" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P2ExpirationDate">
              Expiration Date (if any) (mm/dd/yyyy)
            </label>
            <input type="text" id="s4P2ExpirationDate" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableHead">
          <p>
            <strong>
              I attest, under penalty of perjury, that to the best of my
              knowledge, this employee is authorized to work in the United
              States, and if the employee presented documentation, the
              documentation I examined appears to be genuine and to relate to
              the individual who presented it.
            </strong>
          </p>
        </div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P2NameOfEmployer">
              Name of Employer or Authorized Representative{" "}
            </label>
            <input type="text" id="s4P2NameOfEmployer" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P2SignatureOfEmployer">
              Signature of Employer or Authorized Representative
            </label>
            <input
              type="text"
              id="s4P2SignatureOfEmployer"
              className="pdfInput"
            />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P2TodayDate">Today's Date (mm/dd/yyyy)</label>
            <input type="text" id="s4P2TodayDate" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P2AdditionalInformation">
              Additional Information (Initial and date each notation.){" "}
            </label>
            <input
              type="text"
              id="s4P2AdditionalInformation"
              className="pdfInput"
            />
          </div>
          <div className="pdfTableInputInner">
            <div className="p-1 d-flex align-items-start">
              <input type="checkbox" name="" id="s4P2AlternateDhs" />
              <label for="s4P2AlternateDhs" className="d-inline ms-1">
                Check here if you used an alternative procedure authorized by
                DHS to examine documents.
              </label>
            </div>
          </div>
        </div>
        <div className="pdfTableHead"></div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P3Date">Date (mm/dd/yyyy)</label>
            <input type="text" id="s4P3Date" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P3LastName">Last Name (Family Name)</label>
            <input type="text" id="s4P3LastName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P3FirstName">First Name (Given Name) </label>
            <input type="text" id="s4P3FirstName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P3MiddleName">Middle Initial</label>
            <input type="text" id="s4P3MiddleName" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableHead">
          <p>
            Reverification: If the employee requires reverification, your
            employee can choose to present any acceptable List A or List C
            documentation to show continued employment authorization. Enter the
            document information in the spaces below.
          </p>
        </div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P3DocTitle">Document Title</label>
            <input type="text" id="s4P3DocTitle" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P3DocNumber">Document Number (if any) </label>
            <input type="text" id="s4P3DocNumber" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P3ExpirationDate">
              Expiration Date (if any) (mm/dd/yyyy)
            </label>
            <input type="text" id="s4P3ExpirationDate" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableHead">
          <p>
            <strong>
              I attest, under penalty of perjury, that to the best of my
              knowledge, this employee is authorized to work in the United
              States, and if the employee presented documentation, the
              documentation I examined appears to be genuine and to relate to
              the individual who presented it.
            </strong>
          </p>
        </div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P3NameOfEmployer">
              Name of Employer or Authorized Representative{" "}
            </label>
            <input type="text" id="s4P3NameOfEmployer" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P3SignatureOfEmployer">
              Signature of Employer or Authorized Representative
            </label>
            <input
              type="text"
              id="s4P3SignatureOfEmployer"
              className="pdfInput"
            />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P3TodayDate">Today's Date (mm/dd/yyyy)</label>
            <input type="text" id="s4P3TodayDate" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P3AdditionalInformation">
              Additional Information (Initial and date each notation.){" "}
            </label>
            <input
              type="text"
              id="s4P3AdditionalInformation"
              className="pdfInput"
            />
          </div>
          <div className="pdfTableInputInner">
            <div className="p-1 d-flex align-items-start">
              <input type="checkbox" name="" id="s4P3AlternateDhs" />
              <label for="s4P3AlternateDhs" className="d-inline ms-1">
                Check here if you used an alternative procedure authorized by
                DHS to examine documents.
              </label>
            </div>
          </div>
        </div>
        <div className="d-flex gap-3 justify-content-between mt-4 border-top border-black pt-1">
          <p>Form I-9 Edition 01/20/25</p>
          <p>Page 4 of 4 </p>
        </div>
      </div>
    </>
  );
};

export default I9Form;
